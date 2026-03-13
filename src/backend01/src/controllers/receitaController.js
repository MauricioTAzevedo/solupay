// src/controllers/receitaController.js
import mongoose from "mongoose";
import Receitas from "../models/Receita.js";
import ContaBancaria from "../models/ContaBancaria.js";

/* ---------------- Utils ---------------- */
function pick(...vals) {
  for (const v of vals) if (typeof v !== "undefined" && v !== null) return v;
  return undefined;
}

function toObjectIdIfValid(id) {
  if (!id) return undefined;
  if (id instanceof mongoose.Types.ObjectId) return id;
  if (typeof id === "object" && id !== null && id._bsontype === "ObjectID") return id;
  if (typeof id === "string" && mongoose.Types.ObjectId.isValid(id)) {
    return new mongoose.Types.ObjectId(String(id));
  }
  return id;
}

function numberFrom(value) {
  if (typeof value === "string") value = value.replace(",", ".");
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
}

function decimalLikeToNumber(v) {
  if (v == null) return 0;
  if (typeof v === "number") return v;
  if (typeof v === "string") return Number(v);
  if (typeof v === "object" && typeof v.toString === "function") return Number(v.toString());
  return Number(v);
}

/* Atualiza o saldo da conta com sessão e valida status */
async function ajustarSaldoConta({ session, idConta, delta }) {
  const conta = await ContaBancaria.findById(idConta).session(session);
  if (!conta) throw new Error("Conta não encontrada");
  if (conta.status && conta.status !== "ativa") {
    throw new Error(`Conta está ${conta.status}, não deve haver movimentação`);
  }
  const saldoAtual = decimalLikeToNumber(conta.saldo);
  conta.saldo = saldoAtual + Number(delta);
  await conta.save({ session });
  return conta;
}

/* ---------------- Controllers ---------------- */

export async function createReceita(req, res) {
  const session = await mongoose.startSession();
  try {
    const body = req.body || {};

    // Aceita variações de nomes que você usa no Insomnia
    const rawUser      = pick(body._idUsuario, body._idusuario, body.usuarioId, body.idUsuario, body.usuario);
    const rawCategoria = pick(body._idCategoria, body._idcategoria, body.categoriaId, body.idCategoria, body.categoria);
    const rawConta     = pick(body._idContaBancaria, body._idcontaBancaria, body._id_conta_bancaria, body.contaId, body.idConta, body._idConta);
    const rawValor     = pick(body.valorReceita, body.valor, body._valorReceita, body._valor);
    const rawData      = pick(body.dataReceita, body.data, body._dataReceita, body.datareceita);

    if (!rawUser)      return res.status(400).json({ error: "Falta _idUsuario" });
    if (!rawCategoria) return res.status(400).json({ error: "Falta _idCategoria" });
    if (!rawConta)     return res.status(400).json({ error: "Falta _idContaBancaria" });

    const valorNum = numberFrom(rawValor);
    if (valorNum === null || valorNum < 0) return res.status(400).json({ error: "valorReceita inválido" });

    const payload = {
      _idUsuario:       toObjectIdIfValid(rawUser),
      _idCategoria:     toObjectIdIfValid(rawCategoria),
      _idContaBancaria: toObjectIdIfValid(rawConta),
      valorReceita:     valorNum,
      dataReceita:      rawData ? new Date(rawData) : new Date(),
    };

    await session.withTransaction(async () => {
      // valida conta antes de criar
      const contaExiste = await ContaBancaria.exists({ _id: payload._idContaBancaria }).session(session);
      if (!contaExiste) return res.status(400).json({ error: "Conta bancária inexistente (use um _idContaBancaria válido)" });

      // 1) cria a receita
      const [nova] = await Receitas.create([payload], { session });
      // 2) soma no saldo da conta associada
      const conta = await ajustarSaldoConta({ session, idConta: payload._idContaBancaria, delta: valorNum });

      // retorno já com saldo atualizado
      res.status(201).json({
        ...nova.toObject(),
        saldoContaAtualizado: decimalLikeToNumber(conta.saldo),
        conta: { _id: conta._id, saldo: decimalLikeToNumber(conta.saldo), status: conta.status }
      });
    });

  } catch (error) {
    const msg = error?.message || "Erro ao criar receita";
    if (/validation/i.test(msg)) return res.status(400).json({ error: msg });
    return res.status(500).json({ error: msg });
  } finally {
    session.endSession();
  }
}

export async function listReceitas(req, res) {
  try {
    const { page = 1, limit = 50 } = req.query;
    const p = Math.max(1, Number(page));
    const l = Math.max(1, Math.min(200, Number(limit)));
    const skip = (p - 1) * l;

    const [items, total] = await Promise.all([
      Receitas.find().sort({ dataReceita: -1 }).skip(skip).limit(l),
      Receitas.countDocuments(),
    ]);
    res.json({ page: p, limit: l, total, items });
  } catch (error) {
    res.status(500).json({ error: error?.message || "Erro ao listar receitas" });
  }
}

export async function getReceitaById(req, res) {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: "ID inválido" });
    const item = await Receitas.findById(id);
    if (!item) return res.status(404).json({ error: "Receita não encontrada" });
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error?.message || "Erro ao obter receita" });
  }
}

export async function getReceitaByUsuario(req, res) {
  try {
    const idParam = pick(req.params._idUsuario, req.params.usuarioId, req.params.idUsuario);
    if (!idParam) return res.status(400).json({ error: "ID de usuário inválido" });

    const cast = toObjectIdIfValid(idParam);
    const query = cast ? { _idUsuario: cast } : { _idUsuario: idParam };

    const items = await Receitas.find(query).sort({ dataReceita: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error?.message || "Erro ao listar receitas do usuário" });
  }
}

export async function updateReceita(req, res) {
  const session = await mongoose.startSession();
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: "ID inválido" });

    const body = req.body || {};
    const novoValor     = pick(body.valorReceita, body.valor, body._valorReceita);
    const novaCategoria = pick(body._idCategoria, body.idCategoria, body.categoriaId);
    const novaConta     = pick(body._idContaBancaria, body._idcontaBancaria, body.contaId, body.idConta, body._idConta);
    const novaData      = pick(body.dataReceita, body.data, body._dataReceita, body.datareceita);

    await session.withTransaction(async () => {
      const atual = await Receitas.findById(id).session(session);
      if (!atual) return res.status(404).json({ error: "Receita não encontrada" });

      const updates = {};
      let delta = 0;
      let contaOrigem = atual._idContaBancaria;
      let contaDestino = contaOrigem;

      if (typeof novoValor !== "undefined" && novoValor !== null) {
        const v = numberFrom(novoValor);
        if (v === null || v < 0) return res.status(400).json({ error: "valorReceita inválido" });
        delta = v - Number(atual.valorReceita);
        updates.valorReceita = v;
      }

      if (novaCategoria) updates._idCategoria = toObjectIdIfValid(novaCategoria);
      if (novaData)      updates.dataReceita  = new Date(novaData);

      if (novaConta) {
        contaDestino = toObjectIdIfValid(novaConta);
        const existe = await ContaBancaria.exists({ _id: contaDestino }).session(session);
        if (!existe) return res.status(400).json({ error: "Conta bancária destino inexistente" });
        updates._idContaBancaria = contaDestino;
      }

      // 1) aplica updates na receita
      const atualizado = await Receitas.findByIdAndUpdate(id, updates, { new: true, runValidators: true, session });
      if (!atualizado) return res.status(404).json({ error: "Receita não encontrada" });

      // 2) reflete no saldo e retorna saldo atualizado
      let contaFinal;
      if (String(contaOrigem) !== String(contaDestino)) {
        await ajustarSaldoConta({ session, idConta: contaOrigem,  delta: -Number(atual.valorReceita) });
        contaFinal = await ajustarSaldoConta({ session, idConta: contaDestino, delta:  Number(atualizado.valorReceita) });
      } else if (delta !== 0) {
        contaFinal = await ajustarSaldoConta({ session, idConta: contaDestino, delta });
      } else {
        contaFinal = await ContaBancaria.findById(contaDestino).session(session);
      }

      return res.json({
        ...atualizado.toObject(),
        saldoContaAtualizado: decimalLikeToNumber(contaFinal?.saldo),
        conta: { _id: contaFinal?._id, saldo: decimalLikeToNumber(contaFinal?.saldo), status: contaFinal?.status }
      });
    });

  } catch (error) {
    const msg = error?.message || "Erro ao atualizar receita";
    if (msg.includes("inválido")) return res.status(400).json({ error: msg });
    return res.status(500).json({ error: msg });
  } finally {
    session.endSession();
  }
}

export async function deleteReceita(req, res) {
  const session = await mongoose.startSession();
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: "ID inválido" });

    await session.withTransaction(async () => {
      const atual = await Receitas.findById(id).session(session);
      if (!atual) return res.status(404).json({ error: "Receita não encontrada" });

      await Receitas.deleteOne({ _id: id }).session(session);
      const conta = await ajustarSaldoConta({
        session,
        idConta: atual._idContaBancaria,
        delta: -Number(atual.valorReceita),
      });

      res.json({ ok: true, message: "Receita deletada", saldoContaAtualizado: decimalLikeToNumber(conta.saldo) });
    });

  } catch (error) {
    return res.status(500).json({ error: error?.message || "Erro ao deletar receita" });
  } finally {
    session.endSession();
  }
}

/* Somar ao valor da mesma receita e refletir no saldo da conta */
export async function incrementarReceita(req, res) {
  const session = await mongoose.startSession();
  try {
    const { id } = req.params;
    const body = req.body || {};
    const incRaw = pick(body.incremento, body.delta, body.valor);
    const inc = numberFrom(incRaw);

    if (!id) return res.status(400).json({ error: "ID inválido" });
    if (inc === null || inc <= 0) return res.status(400).json({ error: "Incremento inválido (use número > 0)" });

    await session.withTransaction(async () => {
      const atual = await Receitas.findById(id).session(session);
      if (!atual) return res.status(404).json({ error: "Receita não encontrada" });

      const novoTotal = Number(atual.valorReceita) + Number(inc);
      await Receitas.updateOne({ _id: id }, { $set: { valorReceita: novoTotal } }, { session });

      const conta = await ajustarSaldoConta({ session, idConta: atual._idContaBancaria, delta: Number(inc) });
      const atualizado = await Receitas.findById(id).session(session);

      return res.json({
        ok: true,
        receita: atualizado,
        saldoContaAtualizado: decimalLikeToNumber(conta.saldo),
        conta: { _id: conta._id, saldo: decimalLikeToNumber(conta.saldo), status: conta.status }
      });
    });
  } catch (e) {
    return res.status(500).json({ error: e?.message || "Erro ao incrementar receita" });
  } finally {
    session.endSession();
  }
}
