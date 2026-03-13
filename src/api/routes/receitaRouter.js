import { Router } from "express";
import {getReceitas,getReceita,postReceita,patchReceita,deleteReceita,receitaDiag,} from "../controllers/receitaController.js";

const router = Router();

router.get("/__diag", receitaDiag);
router.get("/", getReceitas);
router.get("/:id", getReceita);
router.post("/", postReceita);
router.patch("/:id", patchReceita);
router.delete("/:id", deleteReceita);

export default router;
