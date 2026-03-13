import { Router } from "express";
import { getIndicadores } from "../controllers/indicadoresController.js";

const router = Router();

router.get("/:userId", getIndicadores);

export default router;