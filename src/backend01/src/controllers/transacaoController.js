// src/controllers/transacaoController.js
import Transacao from "../models/Transacao.js";
import mongoose from "mongoose";

const CONTAS_COLLECTIONS = ["ContaBancaria", "contabancarias"]; // onde procurar contas
const AUTO_CREATE = false; // não autocriar contas

function pick(...vals) { for (const v of vals) if (v !== undefined && v !== null) return v; return undefined; }
function isValidId(id) { try { return !!id && mongoose.Types.ObjectId.isValid(String(id)); } catch { return false; } }
function toObjectIdIfValid(id) { return isValidId(id) ? new mongoose.Types.ObjectId(String(id)) : undefined; }

function numberFrom(value) {
  if (value === null || typeof value === "undefined") return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string") {
    const cleaned = value.trim().replace(/\s/g, "").replace(/\./g, "").replace(/,/g, ".");
    const n = Number(cleaned);
    return Number.isNaN(n) ? null : n;
  }
  if (typeof value === "object") {
    if (value && Object.prototype.hasOwnProperty.call(value, "$numberDecimal")) {
      const s = String(value.$numberDecimal).trim().replace(/\s/g, "").replace(/\./g, "").replace(/,/g, ".");
      const n = Number(s);
      return Number.isNaN(n) ? null : n;
    }
    try {
      const s = value.toString();
      if (typeof s === "string") return numberFrom(s);
    } catch {}
  }
  return null;
}

function dec128(n) { return mongoose.Types.Decimal128.fromString(String(n)); }
function toNum(d) {
  if (d === null || d === undefined) return 0;
  if (typeof d === "number") return d;
  if (typeof d === "string") return Number(d);
  try { return Number(d.toString()); } catch { return 0; } 
}

async function findContaByIdAny(id, session) {
  if (!id) return { doc: null, col: null, name: null };
  const s = String(id);
  const or = [{ _id: s }];
  if (isValidId(s)) or.unshift({ _id: new mongoose.Types.ObjectId(s) });

  for (const name of CONTAS_COLLECTIONS) {
    const col = mongoose.connection.collection(name);
    const doc = await col.findOne({ $or: or }, { session });
    if (doc) return { doc, col, name };
  }
  return { doc: null, col: null, name: null };
}
async function requireConta(id, session) {
  const out = await findContaByIdAny(id, session);
  if (out.doc) return out;
  if (!AUTO_CREATE) throw new Error("ACCOUNT_NOT_FOUND");
}
function incSaldoUpdate(contaDoc, delta) {
  const isDec = contaDoc && contaDoc.saldo && typeof contaDoc.saldo === "object" && contaDoc.saldo._bsontype === "Decimal128";
  return { $inc: { saldo: isDec ? dec128(delta) : delta } };
}
function efeito(papel, contaDoc, delta, saldoAntesOverride) {
  const before = saldoAntesOverride !== undefined ? saldoAntesOverride : toNum(contaDoc.saldo);
  return {
    papel, // "CONTA" | "ORIGEM" | "DESTINO"
    contaId: String(contaDoc._id),
    saldoAntes: before,
    delta: Number(delta),          // + crédito, - débito
    saldoDepois: before + Number(delta)
  };
}

export async function createTransacao(req, res) {
  const b = req.body || {};

  const rawUser = pick(b._idUsuario, b._idUsuário, b.usuarioId, b.idUsuario, b.usuario, b._idusuario, b.id_usuario);
  const rawConta = pick(b._idContaBancaria, b._idConta, b.contaId, b.idConta, b._idContaBancária, b._idcontabancaria, b.id_conta);
  const rawValor = pick(b._valorTransacao, b._valorTransação, b.valorTransacao, b.valor, b._valor, b.valor_transacao);
  const rawTipo  = pick(b._tipo, b.tipo, b.type);
  const rawData  = pick(b._dataTransacao, b.dataTransacao, b.data, b._data, b._dataTransação, b._datatransacao, b.data_transacao);
  const rawCategoria = pick(b._categoria, b.categoria, b.idCategoria, b.categoriaId);
  const bancoOrigem  = pick(b._bancoOrigem, b.bancoOrigem, b.banco_origem, b._bancoorigem, b._bancorigem);
  const bancoDestino = pick(b._bancoDestino, b.bancoDestino, b.banco_destino, b._bancodestino);

  // validações
  if (!rawUser || rawValor === undefined || rawValor === null || !rawTipo) {
    return res.status(400).json({ error: "Campos obrigatórios faltando: ID Usuário, Valor e Tipo." });
  }
  if (!isValidId(rawUser)) return res.status(400).json({ error: "ID de Usuário inválido." });

  const tipo = String(rawTipo).toUpperCase();
  if (!["RECEITA","DESPESA","TRANSFERENCIA"].includes(tipo)) {
    return res.status(400).json({ error: "Tipo de transação inválido. Deve ser RECEITA, DESPESA ou TRANSFERENCIA." });
  }
  if (tipo !== "TRANSFERENCIA" && !rawConta) {
    return res.status(400).json({ error: "ID Conta é obrigatório para RECEITA/DESPESA." });
  }

  const valor = numberFrom(rawValor);
  if (valor === null || valor <= 0) return res.status(400).json({ error: "Valor da transação inválido." });

  if (typeof rawCategoria !== "undefined" && rawCategoria !== null && rawCategoria !== "") {
    if (!isValidId(rawCategoria)) return res.status(400).json({ error: "Categoria inválida." });
  }

  const payload = {
    _idUsuario: toObjectIdIfValid(rawUser),
    _idContaBancaria: rawConta ? toObjectIdIfValid(rawConta) : undefined,
    _valorTransacao: valor,
    _tipo: tipo,
    _dataTransacao: rawData ? new Date(rawData) : new Date(),
    _bancoOrigem: bancoOrigem ?? undefined,
    _bancoDestino: bancoDestino ?? undefined
  };
  if (rawCategoria && isValidId(rawCategoria)) {
    payload._categoria = new mongoose.Types.ObjectId(String(rawCategoria));
  }

  // se o schema exigir _idContaBancaria em TRANSFERENCIA, usa origem/destino
  if (tipo === "TRANSFERENCIA" && !payload._idContaBancaria) {
    const cand =
      toObjectIdIfValid(bancoOrigem) ||
      toObjectIdIfValid(payload._bancoOrigem) ||
      toObjectIdIfValid(bancoDestino) ||
      toObjectIdIfValid(payload._bancoDestino);
    if (cand) payload._idContaBancaria = cand;
  }

  const session = await mongoose.startSession();
  try {
    let created;
    const efeitos = [];

    await session.withTransaction(async () => {
      if (tipo === "RECEITA") {
        const { doc, col } = await requireConta(payload._idContaBancaria ?? rawConta, session);
        const e = efeito("CONTA", doc, +valor);
        await col.updateOne({ _id: doc._id }, incSaldoUpdate(doc, +valor), { session });
        efeitos.push(e);

      } else if (tipo === "DESPESA") {
        const { doc, col } = await requireConta(payload._idContaBancaria ?? rawConta, session);
        if (toNum(doc.saldo) < valor) throw new Error("INSUFFICIENT_FUNDS");
        const e = efeito("CONTA", doc, -valor);
        await col.updateOne({ _id: doc._id }, incSaldoUpdate(doc, -valor), { session });
        efeitos.push(e);

      } else { // TRANSFERENCIA
        const { doc: origem, col: colOrigem }   = await requireConta(payload._bancoOrigem, session);
        const { doc: destino, col: colDestino } = await requireConta(payload._bancoDestino, session);
        if (String(origem._id) === String(destino._id)) throw new Error("SAME_ACCOUNT_TRANSFER");
        if (toNum(origem.saldo) < valor) throw new Error("INSUFFICIENT_FUNDS");

        const eOrigem  = efeito("ORIGEM",  origem,  -valor);
        const eDestino = efeito("DESTINO", destino, +valor);

        await colOrigem.updateOne({ _id: origem._id },  incSaldoUpdate(origem,  -valor), { session });
        await colDestino.updateOne({ _id: destino._id }, incSaldoUpdate(destino, +valor), { session });

        efeitos.push(eOrigem, eDestino);
      }

      const arr = await Transacao.create([{ ...payload }], { session });
      created = arr?.[0] ?? arr;
    });

    return res.status(201).json({ transacao: created, efeitos });
  } catch (err) {
    if (err.message === "INSUFFICIENT_FUNDS") return res.status(400).json({ error: "Saldo insuficiente." });
    if (err.message === "SAME_ACCOUNT_TRANSFER") return res.status(400).json({ error: "Origem e destino não podem ser a mesma conta." });
    if (err.message === "ACCOUNT_NOT_FOUND") return res.status(400).json({ error: "Conta não encontrada." });
    console.error("createTransacao:", err && err.stack || err);
    return res.status(500).json({ error: "Falha ao criar transação.", details: err.message });
  } finally {
    try { await session.endSession(); } catch {}
  }
}

export async function listTransacoes(req, res) {
  try {
    const qUser = req.query.userId ?? req.query.usuarioId ?? req.query._idUsuario ?? req.query._idUsuário;
    const filtro = {};
    if (qUser && isValidId(qUser)) filtro._idUsuario = new mongoose.Types.ObjectId(String(qUser));
    const transacoes = await Transacao.find(filtro).sort({ _dataTransacao: -1 }).limit(100);
    return res.json(transacoes);
  } catch (err) {
    console.error("listTransacoes:", err);
    return res.status(500).json({ error: "Falha ao listar transações.", details: err.message });
  }
}

export async function getTransacaoById(req, res) {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ error: "ID de Transação inválido." });
    const item = await Transacao.findById(id);
    if (!item) return res.status(404).json({ error: "Transação não encontrada." });
    return res.json(item);
  } catch (err) {
    console.error("getTransacaoById:", err);
    return res.status(500).json({ error: "Falha ao buscar transação.", details: err.message });
  }
}

export async function updateTransacao(req, res) {
  const session = await mongoose.startSession();
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ error: "ID de Transação inválido." });

    const b = req.body || {}, n = {};

    if (["_valorTransacao","_valorTransação","valorTransacao","valor","valor_transacao"].some(k => k in b)) {
      const v = numberFrom(b._valorTransacao ?? b._valorTransação ?? b.valorTransacao ?? b.valor ?? b.valor_transacao);
      if (v === null || v <= 0) return res.status(400).json({ error: "Valor inválido." });
      n._valorTransacao = v;
    }
    if (["_tipo","tipo","type"].some(k => k in b)) {
      const t = String(b._tipo ?? b.tipo ?? b.type).toUpperCase();
      if (!["RECEITA","DESPESA","TRANSFERENCIA"].includes(t)) return res.status(400).json({ error: "Tipo inválido." });
      n._tipo = t;
    }
    if (["_dataTransacao","dataTransacao","_datatransacao","data","data_transacao"].some(k => k in b)) {
      n._dataTransacao = new Date(b._dataTransacao ?? b.dataTransacao ?? b._datatransacao ?? b.data ?? b.data_transacao);
    }

    // categoria no UPDATE: só altera se vier E for ObjectId válido
    if (["_categoria","categoria","idCategoria"].some(k => k in b)) {
      const c = b._categoria ?? b.categoria ?? b.idCategoria;
      if (!c || !isValidId(c)) return res.status(400).json({ error: "Categoria inválida." });
      n._categoria = new mongoose.Types.ObjectId(String(c));
    }

    if (["_bancoOrigem","bancoOrigem","banco_origem","_bancoorigem","_bancorigem"].some(k => k in b))
      n._bancoOrigem = b._bancoOrigem ?? b.bancoOrigem ?? b.banco_origem ?? b._bancoorigem ?? b._bancorigem;
    if (["_bancoDestino","bancoDestino","banco_destino","_bancodestino"].some(k => k in b))
      n._bancoDestino = b._bancoDestino ?? b.bancoDestino ?? b.banco_destino ?? b._bancodestino;
    if (["_idContaBancaria","_idConta","contaId","idConta","_idcontabancaria","id_conta"].some(k => k in b))
      n._idContaBancaria = toObjectIdIfValid(b._idContaBancaria ?? b._idConta ?? b.contaId ?? b.idConta ?? b._idcontabancaria ?? b.id_conta);

    let updatedDoc;
    const efeitosReversao = [];
    const efeitosAplicados = [];

    await session.withTransaction(async () => {
      const atual = await Transacao.findById(id).session(session);
      if (!atual) throw new Error("NOT_FOUND");

      const old = atual.toObject();
      const next = { ...old, ...n };

      const oldTipo  = String(old._tipo || "").toUpperCase();
      const newTipo  = String(next._tipo || "").toUpperCase();
      const oldValor = numberFrom(old._valorTransacao);
      const newValor = numberFrom(next._valorTransacao ?? oldValor);

      const oldContaId = old._idContaBancaria ?? null;
      let   newContaId = next._idContaBancaria ?? oldContaId;

      const oldOrigemId = old._bancoOrigem ?? null;
      const oldDestinoId = old._bancoDestino ?? null;
      const newOrigemId = next._bancoOrigem ?? null;
      const newDestinoId = next._bancoDestino ?? null;

      // se virar TRANSFERENCIA e schema exigir conta, preenche com origem/destino
      if (newTipo === "TRANSFERENCIA" && !newContaId) {
        const cand = toObjectIdIfValid(newOrigemId) || toObjectIdIfValid(newDestinoId);
        if (cand) {
          newContaId = cand;
          next._idContaBancaria = cand;
          n._idContaBancaria = cand; 
        }
      }

      // Reversão do efeito antigo
      if (oldTipo === "RECEITA" && oldContaId && oldValor > 0) {
        const { doc, col } = await requireConta(oldContaId, session);
        const e = efeito("CONTA", doc, -oldValor);
        await col.updateOne({ _id: doc._id }, incSaldoUpdate(doc, -oldValor), { session });
        efeitosReversao.push(e);

      } else if (oldTipo === "DESPESA" && oldContaId && oldValor > 0) {
        const { doc, col } = await requireConta(oldContaId, session);
        const e = efeito("CONTA", doc, +oldValor);
        await col.updateOne({ _id: doc._id }, incSaldoUpdate(doc, +oldValor), { session });
        efeitosReversao.push(e);

      } else if (oldTipo === "TRANSFERENCIA" && oldOrigemId && oldDestinoId && oldValor > 0) {
        const { doc: o, col: co } = await requireConta(oldOrigemId, session);
        const { doc: d, col: cd } = await requireConta(oldDestinoId, session);
        const eO = efeito("ORIGEM",  o, +oldValor);
        const eD = efeito("DESTINO", d, -oldValor);
        await co.updateOne({ _id: o._id }, incSaldoUpdate(o, +oldValor), { session });
        await cd.updateOne({ _id: d._id }, incSaldoUpdate(d, -oldValor), { session });
        efeitosReversao.push(eO, eD);
      }

      // Aplicação do novo efeito
      if (newTipo === "RECEITA") {
        if (!newContaId) throw new Error("ACCOUNT_MISSING");
        const { doc, col } = await requireConta(newContaId, session);
        const e = efeito("CONTA", doc, +newValor);
        await col.updateOne({ _id: doc._id }, incSaldoUpdate(doc, +newValor), { session });
        efeitosAplicados.push(e);

      } else if (newTipo === "DESPESA") {
        if (!newContaId) throw new Error("ACCOUNT_MISSING");
        const { doc, col } = await requireConta(newContaId, session);
        if (toNum(doc.saldo) < newValor) throw new Error("INSUFFICIENT_FUNDS");
        const e = efeito("CONTA", doc, -newValor);
        await col.updateOne({ _id: doc._id }, incSaldoUpdate(doc, -newValor), { session });
        efeitosAplicados.push(e);

      } else if (newTipo === "TRANSFERENCIA") {
        if (!newOrigemId || !newDestinoId) throw new Error("TRANSFER_MISSING_ACCOUNTS");
        const { doc: o, col: co } = await requireConta(newOrigemId, session);
        const { doc: d, col: cd } = await requireConta(newDestinoId, session);
        if (String(o._id) === String(d._id)) throw new Error("SAME_ACCOUNT_TRANSFER");
        if (toNum(o.saldo) < newValor) throw new Error("INSUFFICIENT_FUNDS");
        const eO = efeito("ORIGEM",  o, -newValor);
        const eD = efeito("DESTINO", d, +newValor);
        await co.updateOne({ _id: o._id }, incSaldoUpdate(o, -newValor), { session });
        await cd.updateOne({ _id: d._id }, incSaldoUpdate(d, +newValor), { session });
        efeitosAplicados.push(eO, eD);
      }

      updatedDoc = await Transacao.findByIdAndUpdate(id, n, { new: true, runValidators: true, session });
      if (!updatedDoc) throw new Error("NOT_FOUND");
    });

    return res.json({ transacao: updatedDoc, efeitosReversao, efeitosAplicados });
  } catch (err) {
    if (err.message === "NOT_FOUND") return res.status(404).json({ error: "Transação não encontrada para atualização." });
    if (err.message === "ACCOUNT_NOT_FOUND") return res.status(400).json({ error: "Conta não encontrada." });
    if (err.message === "ACCOUNT_MISSING") return res.status(400).json({ error: "Informe a conta bancária para RECEITA/DESPESA." });
    if (err.message === "INSUFFICIENT_FUNDS") return res.status(400).json({ error: "Saldo insuficiente." });
    if (err.message === "TRANSFER_MISSING_ACCOUNTS") return res.status(400).json({ error: "Para TRANSFERENCIA, informe _bancoOrigem e _bancoDestino." });
    if (err.message === "SAME_ACCOUNT_TRANSFER") return res.status(400).json({ error: "Origem e destino não podem ser a mesma conta." });
    console.error("updateTransacao:", err && err.stack || err);
    return res.status(500).json({ error: "Falha ao atualizar transação.", details: err.message });
  } finally { try { await session.endSession(); } catch {} }
}

export async function deleteTransacao(req, res) {
  const session = await mongoose.startSession();
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ error: "ID de Transação inválido." });

    let removed;
    const efeitosReversao = [];

    await session.withTransaction(async () => {
      const atual = await Transacao.findById(id).session(session);
      if (!atual) throw new Error("NOT_FOUND");

      const tipo = String(atual._tipo || "").toUpperCase();
      const valor = numberFrom(atual._valorTransacao);
      const contaId  = atual._idContaBancaria ?? null;
      const origemId = atual._bancoOrigem ?? null;
      const destinoId= atual._bancoDestino ?? null;

      if (tipo === "RECEITA" && contaId && valor > 0) {
        const { doc, col } = await requireConta(contaId, session);
        const e = efeito("CONTA", doc, -valor);
        await col.updateOne({ _id: doc._id }, incSaldoUpdate(doc, -valor), { session });
        efeitosReversao.push(e);

      } else if (tipo === "DESPESA" && contaId && valor > 0) {
        const { doc, col } = await requireConta(contaId, session);
        const e = efeito("CONTA", doc, +valor);
        await col.updateOne({ _id: doc._id }, incSaldoUpdate(doc, +valor), { session });
        efeitosReversao.push(e);

      } else if (tipo === "TRANSFERENCIA" && origemId && destinoId && valor > 0) {
        const { doc: o, col: co } = await requireConta(origemId, session);
        const { doc: d, col: cd } = await requireConta(destinoId, session);
        const eO = efeito("ORIGEM",  o, +valor);
        const eD = efeito("DESTINO", d, -valor);
        await co.updateOne({ _id: o._id }, incSaldoUpdate(o, +valor), { session });
        await cd.updateOne({ _id: d._id }, incSaldoUpdate(d, -valor), { session });
        efeitosReversao.push(eO, eD);
      }

      removed = await Transacao.findByIdAndDelete(id).session(session);
      if (!removed) throw new Error("NOT_FOUND");
    });

    return res.json({ message: "Transação deletada com sucesso.", efeitosReversao, removed });
  } catch (err) {
    if (err.message === "NOT_FOUND") return res.status(404).json({ error: "Transação não encontrada para exclusão." });
    console.error("deleteTransacao:", err && err.stack || err);
    return res.status(500).json({ error: "Falha ao deletar transação.", details: err.message });
  } finally { try { await session.endSession(); } catch {} }
}
