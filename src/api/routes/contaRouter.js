// Definição das rotas relacionadas as funções do contaController na API Gateway

import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getContas, postConta, patchConta, deleteConta, inativarConta } from "../controllers/contaController.js";

const router = Router();

router.get("/", protect, getContas);
router.post("/", postConta);
router.patch("/saldo/:id", patchConta);
router.delete("/:id", deleteConta);
router.patch("/:id/inativar", inativarConta);

export default router;
