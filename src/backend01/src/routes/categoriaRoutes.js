import express from "express";
import { categoriaController } from "../controllers/categoriaController.js";
import ensureAuth from "../../../api/middleware/auth.js"; 

const router = express.Router();


router.use(ensureAuth);

router.post("/", categoriaController.criarCategoria);
router.get("/", categoriaController.listarCategoria); 
router.put("/:id", categoriaController.editarCategoria);
router.delete("/:id", categoriaController.excluirCategoria);

export default router;