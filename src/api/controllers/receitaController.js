// src/api/controllers/receitaController.js
import client from "../config/axiosClient.js";

// backend01 geralmente expõe PLURAL; mantemos fallback para SINGULAR
const BACKENDS = ["/api/receitas", "/api/receita"];

/* ---------------- helpers ---------------- */
const userHeader = (req) => (req.user?.id ? { "x-user-id": req.user.id } : {});

// normaliza aliases/minúsculas -> formato esperado no backend01
function normalize(b = {}) {
  const out = { ...b };

  // IDs
  if (out._idusuario && !out._idUsuario) out._idUsuario = out._idusuario;
  if (out._idcategoria && !out._idCategoria) out._idCategoria = out._idcategoria;
  if (out._idcontaBancaria && !out._idContaBancaria) out._idContaBancaria = out._idcontaBancaria;
  if (out._id_conta_bancaria && !out._idContaBancaria) out._idContaBancaria = out._id_conta_bancaria;

  // valores/datas
  if (out.valorreceita && !out.valorReceita) out.valorReceita = out.valorreceita;
  if (out.datareceita && !out.dataReceita) out.dataReceita = out.datareceita;
  if (out.valor && !out.valorReceita) out.valorReceita = out.valor;
  if (out.data && !out.dataReceita) out.dataReceita = out.data;

  return out;
}

// faz a requisição tentando plural -> singular; não lança exception em 4xx/5xx
async function callWithFallback(method, suffix = "", { headers, params, data } = {}) {
  let tried = [];
  for (const base of BACKENDS) {
    const url = `${base}${suffix}`;
    const r = await client.request({
      method,
      url,
      headers,
      params,
      data,
      validateStatus: () => true, // não "explodir" em 4xx/5xx
    });
    tried.push(`${client.defaults.baseURL}${url}`);
    if (r.status === 404 || r.status === 405) continue; // tenta a outra
    return { r, tried: `${client.defaults.baseURL}${url}` };
  }
  // se as duas deram 404/405
  return { r: { status: 404, data: { error: "Not Found" } }, tried: tried.join(" | ") };
}

/* ---------------- controllers ---------------- */

// GET /api/receita  (ou /api/receitas)  -> lista
export async function getReceitas(req, res) {
  if (!req.user?.id) return res.status(401).json({ error: "Usuário não autenticado" });

  const headers = userHeader(req);
  const params = { _idUsuario: req.user.id, ...(req.query || {}) };

  const { r, tried } = await callWithFallback("get", "", { headers, params });
  if (r.status >= 400) {
    return res.status(r.status).json({
      message: "Erro ao buscar receitas (backend01)",
      upstream: r.data,
      tried,
    });
  }
  return res.status(200).json(r.data);
}

// GET /api/receita/:id
export async function getReceita(req, res) {
  const headers = userHeader(req);
  const { id } = req.params;

  const { r, tried } = await callWithFallback("get", `/${id}`, { headers });
  if (r.status >= 400) {
    return res.status(r.status).json({
      message: "Erro ao buscar receita (backend01)",
      upstream: r.data,
      tried,
    });
  }
  return res.json(r.data);
}

// POST /api/receita
export async function postReceita(req, res) {
  const body = normalize(req.body);
  const headers = userHeader(req);

  const { r, tried } = await callWithFallback("post", "", { headers, data: body });
  if (r.status >= 400) {
    return res.status(r.status).json({
      message: "Erro ao criar receita (backend01)",
      upstream: r.data, // motivo real vindo do backend01
      tried,
      sent: body,
    });
  }
  return res.status(201).json(r.data);
}

// PATCH /api/receita/:id
export async function patchReceita(req, res) {
  const headers = userHeader(req);
  const body = normalize(req.body);
  const { id } = req.params;

  const { r, tried } = await callWithFallback("patch", `/${id}`, { headers, data: body });
  if (r.status >= 400) {
    return res.status(r.status).json({
      message: "Erro ao atualizar receita (backend01)",
      upstream: r.data,
      tried,
    });
  }
  return res.json(r.data);
}

// DELETE /api/receita/:id
export async function deleteReceita(req, res) {
  const headers = userHeader(req);
  const { id } = req.params;

  const { r, tried } = await callWithFallback("delete", `/${id}`, { headers, data: req.body });
  if (r.status >= 400) {
    return res.status(r.status).json({
      message: "Erro ao excluir receita (backend01)",
      upstream: r.data,
      tried,
    });
  }
  return res.json(r.data);
}

// GET /api/receita/__diag  -> diagnostica a ligação API -> backend01
export async function receitaDiag(_req, res) {
  const checks = [];
  for (const base of BACKENDS) {
    try {
      const r = await client.get(`${base}/__health`, { validateStatus: () => true });
      checks.push({ base: `${client.defaults.baseURL}${base}`, status: r.status, data: r.data });
    } catch (e) {
      checks.push({ base: `${client.defaults.baseURL}${base}`, error: e.message });
    }
  }
  res.json({
    backend01_baseURL: client.defaults.baseURL,
    checks,
    hint: "Se ambos derem 404/405, o backend01 não montou /api/receitas nem /api/receita.",
  });
}
