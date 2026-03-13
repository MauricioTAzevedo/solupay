// src/api/controllers/despesaController.js
import client from "../config/axiosClient.js";

/**
 * Proxy simples para /api/despesa no backend01 (porta 4000 por padrão).
 * Envia headers recebidos adiante (útil para autenticação).
 */

function forwardHeaders(req) {
  // encaminha headers úteis (não envie headers sensíveis sem validar)
  const headers = {};
  if (req.headers?.authorization) headers.authorization = req.headers.authorization;
  if (req.headers?.["x-user-id"]) headers["x-user-id"] = req.headers["x-user-id"];
  return headers;
}

export async function listDespesas(req, res) {
  try {
    const resp = await client.get("/api/despesa", {
      headers: forwardHeaders(req),
      params: req.query,
    });
    return res.status(resp.status).json(resp.data);
  } catch (err) {
    console.error("Gateway listDespesas error:", err.message);
    return res.status(err.response?.status || 500).json(err.response?.data || { error: err.message });
  }
}

export async function getDespesa(req, res) {
  try {
    const { id } = req.params;
    const resp = await client.get(`/api/despesa/${id}`, {
      headers: forwardHeaders(req),
    });
    return res.status(resp.status).json(resp.data);
  } catch (err) {
    console.error("Gateway getDespesa error:", err.message);
    return res.status(err.response?.status || 500).json(err.response?.data || { error: err.message });
  }
}

export async function createDespesa(req, res) {
  try {
    const resp = await client.post("/api/despesa", req.body, { headers: forwardHeaders(req) });
    return res.status(resp.status).json(resp.data);
  } catch (err) {
    console.error("Gateway createDespesa error:", err.response?.data || err.message);
    return res.status(err.response?.status || 500).json(err.response?.data || { error: err.message });
  }
}

export async function updateDespesa(req, res) {
  try {
    const { id } = req.params;
    const resp = await client.put(`/api/despesa/${id}`, req.body, { headers: forwardHeaders(req) });
    return res.status(resp.status).json(resp.data);
  } catch (err) {
    console.error("Gateway updateDespesa error:", err.response?.data || err.message);
    return res.status(err.response?.status || 500).json(err.response?.data || { error: err.message });
  }
}

export async function deleteDespesa(req, res) {
  try {
    const { id } = req.params;
    const resp = await client.delete(`/api/despesa/${id}`, { data: req.body, headers: forwardHeaders(req) });
    return res.status(resp.status).json(resp.data);
  } catch (err) {
    console.error("Gateway deleteDespesa error:", err.response?.data || err.message);
    return res.status(err.response?.status || 500).json(err.response?.data || { error: err.message });
  }
}