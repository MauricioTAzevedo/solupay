import express from "express";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config();
if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
  dotenv.config({ path: path.resolve(__dirname, "../../.env") });
}

import connectDB from "../api/config/database.js";

import contaRoutes from "../api/routes/contaRouter.js";
import relatoriosRouter from "./routes/relatoriosRouter.js";
import dashboardsRouter from "./routes/dashboardsRouter.js";
import indicadoresRouter from "./routes/indicadoresRouter.js";
import categoriaRoutes from "../api/routes/categoriaRouter.js";
import authRoutes from "../api/routes/authRoutes.js";
import grupoRoutes from "../api/routes/grupoRouter.js";
import investimentoRoutes from "../api/routes/investimentoRouter.js";
import receitaRouter from "./routes/receitaRouter.js";
// import transacaoRouter from "./routes/transacaoRouter.js";
import userRoutes from "./routes/userRoutes.js"
import objetivoRoutes from "./routes/objetivoRoutes.js"
import ensureAuth from "../api/middleware/auth.js";
import { createProxyMiddleware } from "http-proxy-middleware";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

connectDB();
import despesaRoutes from "./routes/despesaRoutes.js";
app.get("/", (req, res) => res.send("🚀 API Gateway BFF rodando!"));

app.use("/auth", authRoutes)

app.use("/contas", ensureAuth, contaRoutes);
app.use("/relatorios", ensureAuth, relatoriosRouter);
app.use("/dashboards", ensureAuth, dashboardsRouter);
app.use("/indicadores", ensureAuth, indicadoresRouter);
app.use("/categorias", ensureAuth, categoriaRoutes);
app.use("/auth", authRoutes);
app.use("/grupos", ensureAuth, grupoRoutes);
app.use("/investimentos", ensureAuth, investimentoRoutes);
app.use("/despesa", ensureAuth, despesaRoutes);
app.use("/receita", ensureAuth, receitaRouter);
// app.use("/transacao", transacaoRouter);
app.use("/users", ensureAuth, userRoutes)


app.use("/objetivos", ensureAuth, objetivoRoutes);


app.use((req, res) => res.status(404).json({ error: "Rota não encontrada" }));

app.use((err, req, res, next) => {
  console.error("Erro não tratado:", err);
  res.status(500).json({ error: "Erro interno do servidor" });
});

app.listen(PORT, () => {
  console.log(`🚀 API Gateway BFF rodando na porta ${PORT}`);
});

