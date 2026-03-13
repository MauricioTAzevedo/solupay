import { Router } from "express";
import {
  createTransacao,
  listTransacoes,
  getTransacaoById,
  updateTransacao,
  deleteTransacao
} from "../controllers/transacaoController.js";

const router = Router();

router.post("/", createTransacao);
router.get("/", listTransacoes);
router.get("/:id", getTransacaoById);
router.put("/:id", updateTransacao);
router.patch("/:id", updateTransacao);
router.delete("/:id", deleteTransacao);

export default router;
