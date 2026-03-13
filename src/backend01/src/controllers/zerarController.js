import Categoria from "../models/Categoria.js";
import Despesa from "../models/despesa.js";
import Receita from "../models/Receita.js";
//import User from "../models/User.js";

export const zerarController = {

    async zerarDados(req, res) {
        try {
            const { confirmacao } = req.body;

            if (confirmacao !== "CONFIRMAR_ZERAR_TUDO") {
                return res.status(400).json({
                    success: false,
                    error: "Confirmação necessária. Envie 'CONFIRMAR_ZERAR_TUDO' no corpo da requisição."
                });
            }

            console.log("🔄 Iniciando processo de zerar dados...");

            const [categoriasDeletadas, despesasDeletadas, receitasDeletadas] = await Promise.all([

                    Categoria.deleteMany({}),
                    Despesa.deleteMany({}),
                    Receita.deleteMany({})
                ]);

            console.log("✅ Dados zerados com sucesso!");

            res.json({
                success: true,
                message: "Sistema reiniciado com sucesso! Todos os dados foram zerados.",
                resumo: {
                    categorias_removidas: categoriasDeletadas.deletedCount,
                    receitas_removidas: receitasDeletadas.deletedCount,
                    despesas_removidas: despesasDeletadas.deletedCount
                }
            });
        }

        catch (error) {

            console.error("❌ Erro ao zerar dados:", error);

            res.status(500).json({
                success: false,
                error: "Erro interno ao zerar dados do sistema.",
                details: error.message
            });

        }
    }
}