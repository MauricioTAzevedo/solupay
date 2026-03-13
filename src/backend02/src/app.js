import express from "express";
import dotenv from "dotenv";

import relatoriosRoutes from "./routes/relatoriosRoutes.js";
import cors from "cors";

dotenv.config();

const app = express();
const PORT = process.env.PORT;

app.use(cors());
app.use(express.json());

// Rotas
app.use("/api/relatorios", relatoriosRoutes);

app.get("/", (req, res) => res.send("📊 Backend Analítico rodando!"));

app.get("/health", (req, res) => {
    res.json({
        status: "OK",
        service: "backend-analitico",
        timestamp: new Date().toISOString()
    });
});

export default app