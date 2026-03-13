// routes/dashboardsGatewayRoutes.js
import { Router } from "express";
import { getDespesasCategoria, getEconomiaMensal, getEvolucaoDespesas, getContasPorSaldo } from "../controllers/dashboardsController.js";

const router = Router();

router.get("/despesasCategoria/:userId", getDespesasCategoria);
router.get("/economiaMensal/:userId", getEconomiaMensal);
router.get("/evolucaoDespesas/:userId", getEvolucaoDespesas);
router.get("/contasSaldo/:userId", getContasPorSaldo);

export default router;
