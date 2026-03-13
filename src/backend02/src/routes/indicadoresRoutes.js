import { Router } from "express";
import { indicadores } from "../controllers/indicadoresController.js";

const router = Router();

router.get("/:userId", indicadores);

export default router;