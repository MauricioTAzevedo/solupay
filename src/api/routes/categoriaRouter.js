import express from "express";
import {
    getCategoria,
    postCategoria, 
    putCategoria,
    deleteCategoria
} from "../controllers/categoriaController.js";

const router = express.Router();

router.get('/', getCategoria);
router.post('/', postCategoria);
router.put('/:id', putCategoria);
router.delete('/:id', deleteCategoria);

export default router;