import client from "../config/axiosClient.js";

export async function getCategoria(req, res) {
  try {
    console.log("🔎 Chamando backend01 para buscar categorias...");

    const userId = req.headers["x-user-id"]; // pega o id do usuário autenticado
    if (!userId) {
      return res.status(401).json({ message: "Cabeçalho x-user-id ausente" });
    }

    const response = await client.get("/api/categorias", {
      headers: { "x-user-id": userId },
    });

    console.log("✅ Categorias recebidas do backend01!");
    res.json(response.data);
  } catch (error) {
    const status = error.response?.status || 500;
    console.error("❌ Erro ao buscar categorias:", error.message);
    res.status(status).json({
      message: "Erro ao buscar categorias",
      error: error.response?.data || error.message,
    });
  }
}

export async function postCategoria(req, res) {
  try {
    const { nomeCategoria, tipoCategoria } = req.body;
    console.log("📝 Criando nova categoria:", { nomeCategoria, tipoCategoria });

    if (!nomeCategoria || !tipoCategoria) {
      return res
        .status(400)
        .json({ message: "Nome e Tipo de categoria são obrigatórios" });
    }

    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ message: "Cabeçalho x-user-id ausente" });
    }

    const response = await client.post("/api/categorias", req.body, {
      headers: { "x-user-id": userId },
    });

    console.log("✅ Categoria criada com sucesso!");
    res.status(201).json(response.data);
  } catch (error) {
    const status = error.response?.status || 500;
    console.error("❌ Erro ao criar categoria:", error.message);
    res.status(status).json({
      message: "Erro ao criar categoria",
      error: error.response?.data || error.message,
    });
  }
}

export async function putCategoria(req, res) {
  try {
    const { id } = req.params;
    const { nomeCategoria, tipoCategoria } = req.body;

    console.log(`✏️ Editando categoria ID: ${id}`, req.body);

    if (!nomeCategoria && !tipoCategoria) {
      return res
        .status(400)
        .json({ message: "Pelo menos um campo deve ser preenchido" });
    }

    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ message: "Cabeçalho x-user-id ausente" });
    }

    const response = await client.put(`/api/categorias/${id}`, req.body, {
      headers: { "x-user-id": userId },
    });

    console.log("✅ Categoria editada com sucesso!");
    res.json(response.data);
  } catch (error) {
    const status = error.response?.status || 500;
    console.error("❌ Erro ao editar categoria:", error.message);
    res.status(status).json({
      message: "Erro ao editar categoria",
      error: error.response?.data || error.message,
    });
  }
}

export async function deleteCategoria(req, res) {
  try {
    const { id } = req.params;
    console.log(`🗑️ Excluindo categoria ID: ${id}`);

    const userId = req.headers["x-user-id"];
    if (!userId) {
      return res.status(401).json({ message: "Cabeçalho x-user-id ausente" });
    }

    const response = await client.delete(`/api/categorias/${id}`, {
      headers: { "x-user-id": userId },
    });

    console.log("✅ Categoria excluída com sucesso!");
    res.json(response.data);
  } catch (error) {
    const status = error.response?.status || 500;
    console.error("❌ Erro ao excluir categoria:", error.message);
    res.status(status).json({
      message: "Erro ao excluir categoria",
      error: error.response?.data || error.message,
    });
  }
}
