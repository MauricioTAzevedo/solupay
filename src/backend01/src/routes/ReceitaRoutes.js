// routes/receitaRoutes.js
import { Router } from "express";
import {createReceita, listReceitas, getReceitaById, getReceitaByUsuario,updateReceita, deleteReceita, incrementarReceita} from "../controllers/receitaController.js";

const router = Router();
router.post("/", createReceita);
router.get("/", listReceitas);
router.get("/usuario/:_idUsuario", getReceitaByUsuario);
router.get("/:id", getReceitaById);
router.patch("/:id", updateReceita);
router.put("/:id", updateReceita);
router.patch("/:id/increment", incrementarReceita); 
export default router;
