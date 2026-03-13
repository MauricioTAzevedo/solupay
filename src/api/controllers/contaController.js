import client from "../config/axiosClient.js";

export async function getContas(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({ error: "Usuário não autenticado" });
      }
  
      const response = await client.get("/api/contas", {
        headers: { "x-user-id": req.user.id },
      });
  
      res.status(200).json(response.data);
    } catch (error) {
      console.error("Erro ao buscar contas:", error.response?.data || error.message);
      res
        .status(error.response?.status || 500)
        .json({ message: "Erro ao buscar contas", error: error.response?.data?.error || error.message });
    }
}

export async function postConta(req, res) {
    try {
        const response = await client.post(`/api/contas`, req.body);
        res.status(201).json(response.data);
    } catch (error) {
        res.status(500).json({ message: "Erro ao criar conta", error: error.message });
    }
}

export async function patchConta(req, res) {
    try {
        const { id } = req.params;
        const response = await client.patch(`/api/contas/saldo/${id}`, req.body);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ message: "Erro ao atualizar saldo", error: error.message });
    }
}

export async function inativarConta(req, res) {
  try {
      const { id } = req.params;
      
      // Envia a requisição para o Backend01
      const response = await client.patch(`/api/contas/${id}/inativar`, req.body);
      
      res.json(response.data);
  } catch (error) {
      // --- A CORREÇÃO ESTÁ AQUI ---
      // Pega o status real que veio do backend (ex: 400), senão usa 500
      const statusCode = error.response?.status || 500;
      
      // Pega a mensagem real que veio do backend (ex: "Conta já está inativa")
      const errorMessage = error.response?.data?.error || error.message;

      console.error("Erro no Gateway (Inativar):", errorMessage);
      
      res.status(statusCode).json({ error: errorMessage });
  }
}

export async function deleteConta(req, res) {
    try {
      const { id } = req.params;
      const response = await client.delete(`/api/contas/${id}`, { data: req.body });
      res.json(response.data);
    } catch (error) {
      res.status(500).json({ message: "Erro ao excluir conta", error: error.message });
    }
}