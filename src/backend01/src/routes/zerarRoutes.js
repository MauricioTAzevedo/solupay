import express from "express";
import { zerarController } from "../controllers/zerarController.js";

const router = express.Router();


router.delete("/zerar-dados", zerarController.zerarDados);

//VER STATUS DO SISTEMA
// router.get("/status", zerarController.statusSistema);

export default router;