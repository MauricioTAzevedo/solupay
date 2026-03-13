import { Router } from "express";
import { relatorioFluxoCaixa, relatorioProgressoObjetivos, relatorioPatrimonioLiquido } from "../controllers/relatoriosController.js";

const router = Router();
router.get("/fluxo-caixa/:userId", relatorioFluxoCaixa);
router.get("/progresso-objetivos/:userId", relatorioProgressoObjetivos);
router.get("/patrimonio-liquido/:userId", relatorioPatrimonioLiquido);

export default router;

