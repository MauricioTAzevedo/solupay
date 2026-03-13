import { Router } from "express";
import { getContas, createConta, updateSaldo, deleteConta, inativarConta } from "../controllers/contaController.js";

const router = Router();

router.get("/", getContas);
router.post("/", createConta);
router.patch("/saldo/:id", async (req, res) => {
    const { valor, operacao } = req.body;
    const { id } = req.params;

    try {
        const saldoAtualizado = await updateSaldo(id, valor, operacao);
        res.json(saldoAtualizado);

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});
router.delete("/:id", async (req, res) => {
    const { id } = req.params;
    const { idContaDestino } = req.body || {};

    try {
        const resultado = await deleteConta(id, idContaDestino);
        res.json(resultado);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});
router.patch("/:id/inativar", async (req, res) => {
    const { id } = req.params;
    const { idContaDestino } = req.body || {};

    try {
        const resultado = await inativarConta(id, idContaDestino);
        res.json(resultado);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

export default router;