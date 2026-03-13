import Categoria from "../models/Categoria.js";

export const categoriaController = {
  async criarCategoria(req, res) {
    try {
      const { nomeCategoria, tipoCategoria } = req.body;
      const usuarioId = req.headers["x-user-id"];

      if (!nomeCategoria || !tipoCategoria) {
        return res.status(400).json({
          success: false,
          error: "Nome e tipo da categoria são obrigatórios",
        });
      }

      if (!usuarioId) {
        return res.status(401).json({
          success: false,
          error: "Usuário não autenticado",
        });
      }

      const novaCategoria = await Categoria.create({
        nomeCategoria,
        tipoCategoria,
        usuarioId,
      });

      console.log("✅ [CATEGORIA] Categoria criada com sucesso");

      res.status(201).json({
        success: true,
        message: "Categoria criada com sucesso!",
        categoria: novaCategoria,
      });
    } catch (error) {
      console.error("❌ [CATEGORIA] Erro ao criar categoria:", error);

      if (error.code === 11000) {
        return res.status(400).json({
          success: false,
          error: "Categoria já existe para este usuário",
        });
      }

      res.status(500).json({
        success: false,
        error: "Erro interno ao criar categoria",
        details: error.message,
      });
    }
  },

  async listarCategoria(req, res) {
    try {
      const usuarioId = req.headers["x-user-id"];

      console.log("👤 [CATEGORIA] Listando categorias do usuário:", usuarioId);

      if (!usuarioId) {
        return res.status(401).json({
          success: false,
          error: "Usuário não autenticado",
        });
      }

      // Filtra categorias apenas do usuário logado
      const categorias = await Categoria.find({ usuarioId });

      console.log(`✅ [CATEGORIA] ${categorias.length} categorias encontradas`);

      res.json({
        success: true,
        count: categorias.length,
        categorias: categorias,
      });
    } catch (error) {
      console.error("❌ [CATEGORIA] Erro ao buscar categorias:", error);
      res.status(500).json({
        success: false,
        error: "Erro interno ao buscar categorias",
        details: error.message,
      });
    }
  },

  async editarCategoria(req, res) {
    try {
      const { id } = req.params;
      const { nomeCategoria, tipoCategoria } = req.body;
      const usuarioId = req.headers["x-user-id"];

      if (!usuarioId) {
        return res.status(401).json({
          error: "Usuário não autenticado",
        });
      }

      // Verifica se a categoria pertence ao usuário
      const categoria = await Categoria.findOne({ _id: id, usuarioId });

      if (!categoria) {
        return res.status(404).json({
          error: "Categoria não encontrada",
        });
      }

      const categoriaAtualizada = await Categoria.findByIdAndUpdate(
        id,
        {
          ...(nomeCategoria && { nomeCategoria }),
          ...(tipoCategoria && { tipoCategoria }),
        },
        {
          new: true,
          runValidators: true,
        }
      );

      res.json({
        success: true,
        message: "Categoria atualizada com sucesso!",
        categoria: categoriaAtualizada,
      });
    } catch (error) {
      console.error("Erro ao editar categoria:", error);

      if (error.name === "CastError") {
        return res.status(400).json({
          error: "ID da categoria inválido",
        });
      }

      res.status(500).json({
        error: "Erro interno ao editar categoria",
        details: error.message,
      });
    }
  },

  async excluirCategoria(req, res) {
    try {
      const { id } = req.params;
      const usuarioId = req.headers["x-user-id"];

      if (!usuarioId) {
        return res.status(401).json({
          error: "Usuário não autenticado",
        });
      }

      const categoriaExcluida = await Categoria.findOneAndDelete({
        _id: id,
        usuarioId,
      });

      if (!categoriaExcluida) {
        return res.status(404).json({
          error: "Categoria não encontrada",
        });
      }

      res.json({
        success: true,
        message: "Categoria excluída com sucesso!",
        categoria: categoriaExcluida,
      });
    } catch (error) {
      console.error("Erro ao excluir categoria:", error);

      if (error.name === "CastError") {
        return res.status(400).json({
          error: "ID da Categoria inválido",
        });
      }

      res.status(500).json({
        error: "Erro interno ao excluir categoria",
        details: error.message,
      });
    }
  },
};
