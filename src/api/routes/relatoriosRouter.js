import { Router } from "express";
import { getRelatorioFluxoCaixa, getRelatorioProgressoObjetivos, getRelatorioPatrimonioLiquido } from "../controllers/relatoriosController.js";

const router = Router();

router.get("/fluxo-caixa/:userId", getRelatorioFluxoCaixa);
router.get("/progresso-objetivos/:userId", getRelatorioProgressoObjetivos);
router.get("/patrimonio-liquido/:userId", getRelatorioPatrimonioLiquido);

export default router;
