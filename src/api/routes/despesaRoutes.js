// src/api/routes/despesaRoutes.js
import { Router } from "express";
import {
  listDespesas,
  getDespesa,
  createDespesa,
  updateDespesa,
  deleteDespesa
} from "../controllers/despesaController.js";

const router = Router();

router.get("/", listDespesas);
router.post("/", createDespesa);
router.get("/:id", getDespesa);
router.put("/:id", updateDespesa);
router.delete("/:id", deleteDespesa);

export default router;
