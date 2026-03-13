import { Router } from "express";
import { getObjetivo, createObjetivo, deleteObjetivo, updateObjetivo } from "../controllers/objetivoController.js";

const router = Router()

router.get("/", getObjetivo)
router.post("/", createObjetivo)
router.patch("/:id", updateObjetivo)
router.delete("/:id", deleteObjetivo)

export default router