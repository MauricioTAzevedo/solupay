import express from "express";
import { despesasPorCategoria, economiaMensal, evolucaoDespesas, contasPorSaldo } from "../controllers/dashboardsController.js";
import { parseDateStart, parseDateEnd } from "../utils/dateUtils.js";

const router = express.Router();

router.get("/despesasCategoria/:userId", async (req, res) => {
  try {
    const startDate = parseDateStart(req.query.startDate);
    const endDate = parseDateEnd(req.query.endDate);
    const data = await despesasPorCategoria(req.params.userId, startDate, endDate);
    res.json(data);
  } catch (error) {
    console.error("Erro em /despesasCategoria:", error);
    res.status(500).json({ error: "Erro ao obter despesas por categoria" });
  }
});

router.get("/economiaMensal/:userId", async (req, res) => {
  try {
    const startDate = parseDateStart(req.query.startDate);
    const endDate = parseDateEnd(req.query.endDate);
    const data = await economiaMensal(req.params.userId, startDate, endDate);
    res.json({ economia: data });
  } catch (error) {
    console.error("Erro em /economiaMensal:", error);
    res.status(500).json({ error: "Erro ao obter economia mensal" });
  }
});

router.get('/evolucaoDespesas/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { startDate, endDate } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ 
        error: 'startDate e endDate são obrigatórios' 
      });
    }
    
    const resultado = await evolucaoDespesas(userId, startDate, endDate);
    res.json(resultado);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/contasSaldo/:userId", async (req, res) => {
  try {
    const data = await contasPorSaldo(req.params.userId);
    res.json(data);
  } catch (error) {
    console.error("Erro em /contasSaldo:", error);
    res.status(500).json({ error: "Erro ao obter contas e saldos" });
  }
});

export default router;

