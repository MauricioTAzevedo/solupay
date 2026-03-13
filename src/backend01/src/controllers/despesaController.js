import mongoose from "mongoose";
import Despesa from "../models/despesa.js";
import ContaBancaria from "../models/ContaBancaria.js";

/* helpers */
function pick(...vals) {
  for (const v of vals) {
    if (typeof v !== "undefined" && v !== null) return v;
  }
  return undefined;
}

function toObjectIdIfValid(id) {
  if (!id) return undefined;
  if (id instanceof mongoose.Types.ObjectId) return id;
  if (typeof id === "string" && mongoose.Types.ObjectId.isValid(id)) return new mongoose.Types.ObjectId(String(id));
  return id;
}

function numberFrom(value) {
  if (value === null || typeof value === "undefined") return null;
  if (typeof value === "string") value = value.replace(",", ".");
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
}

function decimalToNumber(d) {
  if (d == null) return 0;
  if (typeof d === "object" && typeof d.toString === "function") {
    return parseFloat(d.toString());
  }
  return Number(d);
}

async function applyDebit(conta, valor, opts = {}) {
  // valor: número (float)
  if (!conta) throw new Error("Conta não encontrada");
  if (conta.status !== "ativa") throw new Error(`Conta está ${conta.status}`);
  const saldoAtual = decimalToNumber(conta.saldo);
  if (isNaN(saldoAtual)) throw new Error("Saldo da conta inválido");
  const v = Number(valor);
  if (isNaN(v)) throw new Error("Valor inválido");
  if (saldoAtual < v) throw new Error("Saldo insuficiente");
  const novo = saldoAtual - v;
  conta.saldo = mongoose.Types.Decimal128.fromString(String(novo));
  await conta.save(opts);
  return conta;
}

async function applyCredit(conta, valor, opts = {}) {
  if (!conta) throw new Error("Conta não encontrada");
  const saldoAtual = decimalToNumber(conta.saldo);
  const v = Number(valor);
  if (isNaN(v)) throw new Error("Valor inválido");
  const novo = saldoAtual + v;
  conta.saldo = mongoose.Types.Decimal128.fromString(String(novo));
  await conta.save(opts);
  return conta;
}

/* controllers */

export async function getDespesas(req, res) {
  try {
    const { usuario, categoria, status, from, to, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (usuario && mongoose.Types.ObjectId.isValid(usuario)) filter._idUsuario = toObjectIdIfValid(usuario);
    if (categoria && mongoose.Types.ObjectId.isValid(categoria)) filter._idCategoria = toObjectIdIfValid(categoria);
    if (status) filter.status = status;
    if (from || to) filter.datadespesa = {};
    if (from) filter.datadespesa.$gte = new Date(from);
    if (to) filter.datadespesa.$lte = new Date(to);

    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Despesa.find(filter).sort({ datadespesa: -1 }).skip(skip).limit(Number(limit)),
      Despesa.countDocuments(filter)
    ]);

    return res.json({ page: Number(page), limit: Number(limit), total, items });
  } catch (error) {
    console.error("Erro ao listar despesas:", error);
    return res.status(500).json({ error: "Erro ao listar despesas" });
  }
}

export async function getDespesaById(req, res) {
  try {
    const { id } = req.params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: "ID inválido" });
    const despesa = await Despesa.findById(id);
    if (!despesa) return res.status(404).json({ error: "Despesa não encontrada" });
    return res.json(despesa);
  } catch (error) {
    console.error("Erro ao obter despesa:", error);
    return res.status(500).json({ error: "Erro ao obter despesa" });
  }
}

export async function createDespesa(req, res) {
  const session = await mongoose.startSession();
  let usingTx = false;
  try {
    const body = req.body || {};
    const rawUser = pick(body._idUsuario, body.usuarioId, body.idUsuario, body.usuario);
    const rawCategoria = pick(body._idCategoria, body.categoria, body.categoriaId, body.idCategoria);
    const rawConta = pick(body._idContaBancaria, body.contaId, body.idConta, body._idConta);
    const rawValor = pick(body.valordespesa, body.valor, body.valorDespesa);
    const rawData = pick(body.datadespesa, body.data, body.dataDespesa);

    // validações básicas
    if (!rawUser || String(rawUser).trim() === "") return res.status(400).json({ error: "Usuário inválido (falta _idUsuario)" });
    if (!rawCategoria || String(rawCategoria).trim() === "") return res.status(400).json({ error: "_idCategoria / categoria é obrigatório" });
    if (!rawConta || String(rawConta).trim() === "") return res.status(400).json({ error: "_idContaBancaria é obrigatório" });

    const valorNum = numberFrom(rawValor);
    if (valorNum === null || valorNum <= 0) return res.status(400).json({ error: "Valor inválido" });

    // tenta iniciar transação (se suportado pelo Mongo)
    try { await session.startTransaction(); usingTx = true; } catch (e) { usingTx = false; }

    const _idUsuario = toObjectIdIfValid(rawUser);
    const _idCategoria = toObjectIdIfValid(rawCategoria);
    const _idContaBancaria = toObjectIdIfValid(rawConta);

    // buscar conta (com ou sem sessão)
    const conta = usingTx
      ? await ContaBancaria.findById(_idContaBancaria).session(session)
      : await ContaBancaria.findById(_idContaBancaria);

    if (!conta) {
      if (usingTx) { await session.abortTransaction(); session.endSession(); }
      return res.status(404).json({ error: "Conta bancária não encontrada" });
    }

    // checar saldo (opcional — applyDebit também checa)
    const saldoAtual = decimalToNumber(conta.saldo);
    if (isNaN(saldoAtual)) {
      if (usingTx) { await session.abortTransaction(); session.endSession(); }
      return res.status(500).json({ error: "Saldo da conta inválido" });
    }
    if (saldoAtual < valorNum) {
      if (usingTx) { await session.abortTransaction(); session.endSession(); }
      return res.status(400).json({ error: "Saldo insuficiente na conta bancária" });
    }

    // debita (applyDebit já salva a conta). passa session quando usando transação.
   if (usingTx) {
  await applyDebit(conta, valorNum, { session });
} else {
  await applyDebit(conta, valorNum);
}

    // monta payload da despesa e cria
   const payload = {
  _idUsuario,
  _idCategoria,
  _idContaBancaria,
  valordespesa: valorNum,
  datadespesa: rawData ? new Date(rawData) : new Date(),
  dataVendespesa: pick(body.dataVendespesa, body.dataVencimento) ? new Date(pick(body.dataVendespesa, body.dataVencimento)) : undefined,
  status: pick(body.status, "pendente"),
  saldo: conta.saldo // <-- grava o Decimal128 atual da conta na despesa
};

    let created;
    if (usingTx) {
      const arr = await Despesa.create([payload], { session });
      created = Array.isArray(arr) ? arr[0] : arr;
      await session.commitTransaction();
      session.endSession();
    } else {
      created = await Despesa.create(payload);
    }

    // recarrega conta para retornar o novo saldo atualizado (visibilidade no response)
    const contaAfter = await ContaBancaria.findById(_idContaBancaria);

    return res.status(201).json({ despesa: created, contaAfter });
  } catch (error) {
    try { if (session.inTransaction()) await session.abortTransaction(); } catch (e) {}
    session.endSession();
    console.error("Erro ao criar despesa:", error);
    const msg = String(error.message || "").toLowerCase();
    if (msg.includes("saldo insuficiente")) return res.status(400).json({ error: "Saldo insuficiente na conta bancária" });
    return res.status(500).json({ error: error.message || "Erro ao criar despesa" });
  }
}

export async function updateDespesa(req, res) {
  const session = await mongoose.startSession();
  let usingTx = false;
  try {
    const { id } = req.params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: "ID inválido" });

    const body = req.body || {};
    const existing = await Despesa.findById(id);
    if (!existing) return res.status(404).json({ error: "Despesa não encontrada" });

    // campos possíveis
    const rawConta = pick(body._idContaBancaria, body.contaId, body.idConta);
    const rawValor = pick(body.valordespesa, body.valor, body.valorDespesa);
    const rawData = pick(body.datadespesa, body.data, body.dataDespesa);

    const updates = {};
    if (rawData) updates.datadespesa = new Date(rawData);
    if (body._idUsuario && mongoose.Types.ObjectId.isValid(body._idUsuario)) updates._idUsuario = toObjectIdIfValid(body._idUsuario);
    if (body._idCategoria && mongoose.Types.ObjectId.isValid(body._idCategoria)) updates._idCategoria = toObjectIdIfValid(body._idCategoria);
    if (body.status) updates.status = body.status;

    const newValor = typeof rawValor !== "undefined" ? numberFrom(rawValor) : undefined;
    const newConta = rawConta && mongoose.Types.ObjectId.isValid(rawConta) ? toObjectIdIfValid(rawConta) : undefined;

    // se não muda valor/conta, só atualiza normal
    if (typeof newValor === "undefined" && !newConta) {
      const updated = await Despesa.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
      return res.json(updated);
    }

    if (typeof newValor !== "undefined" && (isNaN(newValor) || newValor <= 0)) return res.status(400).json({ error: "Valor da despesa inválido" });

    // iniciar transação quando possível
    try { await session.startTransaction(); usingTx = true; } catch(e) { usingTx = false; }

    if (usingTx) {
      const contaAtual = await ContaBancaria.findById(existing._idContaBancaria).session(session);
      if (!contaAtual) { await session.abortTransaction(); session.endSession(); return res.status(404).json({ error: "Conta bancária antiga não encontrada" }); }

      if (newConta && String(newConta) !== String(existing._idContaBancaria)) {
        // trocou de conta: estorna na antiga e debita na nova
        const contaNova = await ContaBancaria.findById(newConta).session(session);
        if (!contaNova) { await session.abortTransaction(); session.endSession(); return res.status(404).json({ error: "Conta bancária nova não encontrada" }); }

        await applyCredit(contaAtual, Number(existing.valordespesa || 0), { session });
        const valorADebitar = typeof newValor !== "undefined" ? newValor : Number(existing.valordespesa || 0);
        await applyDebit(contaNova, valorADebitar, { session });

        updates._idContaBancaria = newConta;
        if (typeof newValor !== "undefined") updates.valordespesa = newValor;
      } else {
        // mesma conta: ajusta diferença
        if (typeof newValor !== "undefined") {
          const oldVal = Number(existing.valordespesa || 0);
          const diff = newValor - oldVal;
          if (diff > 0) {
            await applyDebit(contaAtual, diff, { session });
          } else if (diff < 0) {
            await applyCredit(contaAtual, Math.abs(diff), { session });
          }
          updates.valordespesa = newValor;
        }
      }

      const updated = await Despesa.findByIdAndUpdate(id, updates, { new: true, runValidators: true, session });
      await session.commitTransaction();
      session.endSession();
      return res.json(updated);
    } else {
      // fallback sem transação
      const contaAtual = await ContaBancaria.findById(existing._idContaBancaria);
      if (!contaAtual) return res.status(404).json({ error: "Conta bancária antiga não encontrada" });

      if (newConta && String(newConta) !== String(existing._idContaBancaria)) {
        const contaNova = await ContaBancaria.findById(newConta);
        if (!contaNova) return res.status(404).json({ error: "Conta bancária nova não encontrada" });

        await applyCredit(contaAtual, Number(existing.valordespesa || 0));
        const valorADebitar = typeof newValor !== "undefined" ? newValor : Number(existing.valordespesa || 0);
        await applyDebit(contaNova, valorADebitar);

        updates._idContaBancaria = newConta;
        if (typeof newValor !== "undefined") updates.valordespesa = newValor;
      } else {
        if (typeof newValor !== "undefined") {
          const oldVal = Number(existing.valordespesa || 0);
          const diff = newValor - oldVal;
          if (diff > 0) await applyDebit(contaAtual, diff);
          else if (diff < 0) await applyCredit(contaAtual, Math.abs(diff));
          updates.valordespesa = newValor;
        }
      }

      const updated = await Despesa.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
      return res.json(updated);
    }
  } catch (error) {
    try { if (session.inTransaction()) await session.abortTransaction(); } catch(e) {}
    session.endSession();
    console.error("Erro ao atualizar despesa:", error);
    if (String(error.message).toLowerCase().includes("saldo insuficiente")) return res.status(400).json({ error: "Saldo insuficiente na conta bancária" });
    return res.status(500).json({ error: error.message || "Erro ao atualizar despesa" });
  }
}

export async function deleteDespesa(req, res) {
  const session = await mongoose.startSession();
  let usingTx = false;
  try {
    const { id } = req.params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: "ID inválido" });

    try { await session.startTransaction(); usingTx = true; } catch(e) { usingTx = false; }

    if (usingTx) {
      const despesa = await Despesa.findById(id).session(session);
      if (!despesa) { await session.abortTransaction(); session.endSession(); return res.status(404).json({ error: "Despesa não encontrada" }); }

      const conta = await ContaBancaria.findById(despesa._idContaBancaria).session(session);
      if (!conta) { await session.abortTransaction(); session.endSession(); return res.status(404).json({ error: "Conta bancária vinculada não encontrada" }); }

      await applyCredit(conta, Number(despesa.valordespesa || 0), { session });
      await Despesa.findByIdAndDelete(id).session(session);

      await session.commitTransaction();
      session.endSession();
      return res.json({ message: "Despesa deletada e valor estornado à conta bancária" });
    } else {
      const despesa = await Despesa.findById(id);
      if (!despesa) return res.status(404).json({ error: "Despesa não encontrada" });

      const conta = await ContaBancaria.findById(despesa._idContaBancaria);
      if (!conta) return res.status(404).json({ error: "Conta bancária vinculada não encontrada" });

      await applyCredit(conta, Number(despesa.valordespesa || 0));
      await Despesa.findByIdAndDelete(id);
      return res.json({ message: "Despesa deletada e valor estornado à conta bancária" });
    }
  } catch (error) {
    try { if (session.inTransaction()) await session.abortTransaction(); } catch(e) {}
    session.endSession();
    console.error("Erro ao deletar despesa (estorno):", error);
    return res.status(500).json({ error: error.message || "Erro ao deletar despesa" });
  }
}

export async function getDespesasDoUsuario(req, res) {
  try {
    const { usuarioId } = req.params;
    if (!usuarioId || !mongoose.Types.ObjectId.isValid(usuarioId)) return res.status(400).json({ error: "ID de usuário inválido" });
    const itens = await Despesa.find({ _idUsuario: usuarioId }).sort({ datadespesa: -1 });
    return res.json(itens);
  } catch (error) {
    console.error("Erro ao listar despesas do usuário:", error);
    return res.status(500).json({ error: "Erro ao listar despesas do usuário" });
  }
}

export async function getResumoMensal(req, res) {
  try {
    const { usuario, ano, mes } = req.query;
    const match = {};
    if (usuario && mongoose.Types.ObjectId.isValid(usuario)) match._idUsuario = mongoose.Types.ObjectId(usuario);

    if (ano && mes) {
      const start = new Date(Number(ano), Number(mes) - 1, 1);
      const end = new Date(Number(ano), Number(mes), 1);
      match.datadespesa = { $gte: start, $lt: end };
    }

    const result = await Despesa.aggregate([
      { $match: match },
      {
        $group: {
          _id: { year: { $year: "$datadespesa" }, month: { $month: "$datadespesa" } },
          total: { $sum: "$valordespesa" },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": -1, "_id.month": -1 } }
    ]);

    return res.json(result);
  } catch (error) {
    console.error("Erro no resumo mensal:", error);
    return res.status(500).json({ error: "Erro ao gerar resumo mensal" });
  }
}

export async function updateSaldo(idConta, valor, operacao) {
  try {
    if (!idConta) throw new Error("ID da conta é obrigatório");
    if (valor === undefined || valor === null) throw new Error("Valor é obrigatório");
    if (!operacao) throw new Error("Operação é obrigatória");

    const conta = await ContaBancaria.findById(idConta);
    if (!conta) throw new Error("Conta não encontrada");
    if (conta.status !== "ativa") throw new Error(`Conta está ${conta.status}, não deve haver movimentação!`);

    // pega saldo como número
    let saldoAtual = 0;
    if (typeof conta.saldo === "object" && typeof conta.saldo.toString === "function") {
      saldoAtual = parseFloat(conta.saldo.toString());
    } else {
      saldoAtual = parseFloat(conta.saldo);
    }
    if (isNaN(saldoAtual)) throw new Error("Saldo da conta inválido");

    const valorNumerico = Number(String(valor).replace(",", "."));
    if (isNaN(valorNumerico)) throw new Error("Valor deve ser numérico");

    let novoSaldo;
    if (operacao === "adicao") {
      novoSaldo = saldoAtual + valorNumerico;
    } else if (operacao === "subtracao") {
      novoSaldo = saldoAtual - valorNumerico;
    } else {
      throw new Error("Operação inválida. Use 'adicao' ou 'subtracao'");
    }

    // converte para Decimal128 e salva
    conta.saldo = mongoose.Types.Decimal128.fromString(Number(novoSaldo).toFixed(2).toString());
    await conta.save();

    return conta;
  } catch (err) {
    throw err;
  }
}