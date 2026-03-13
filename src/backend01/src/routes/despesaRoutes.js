import express from "express";
import {
  getDespesas,
  getDespesaById,
  createDespesa,
  updateDespesa,
  deleteDespesa,
  getDespesasDoUsuario,
  getResumoMensal
} from "../controllers/despesaController.js";

const router = express.Router();

router.get("/", getDespesas);
router.get("/resumo-mensal", getResumoMensal);
router.get("/usuario/:usuarioId", getDespesasDoUsuario);
router.get("/:id", getDespesaById);
router.post("/", createDespesa);
router.put("/:id", updateDespesa);
router.delete("/:id", deleteDespesa);

export default router;
