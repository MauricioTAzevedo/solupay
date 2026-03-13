// src/backend01/src/app.js
import express from "express";
import cors from "cors";

import userRoutes from "./routes/userRoutes.js";
import categoriaRoutes from "./routes/categoriaRoutes.js";
import contaRoutes from "./routes/contaRoutes.js";
import investimentoRoutes from "./routes/investimentoRoutes.js";
import despesaRoutes from "./routes/despesaRoutes.js";
import grupoRoutes from "./routes/grupoRoutes.js";
import ReceitaRoutes from "./routes/ReceitaRoutes.js";
import transacaoRoutes from "./routes/transacaoRoutes.js";
import objetivoRoutes from "./routes/objetivoRoutes.js"
import ensureAuth from "../../api/middleware/auth.js";

const app = express();


app.use(cors({
  origin: "http://localhost:5173", // URL do seu frontend
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH" , "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "x-user-id"]
}));

// Middleware para JSON
app.use(express.json());

// Rotas
app.use("/api/users", userRoutes);
app.use("/api/categorias", categoriaRoutes);
app.use("/api/investimentos", investimentoRoutes);
app.use("/api/contas", contaRoutes);
app.use("/api/despesa", despesaRoutes);
app.use("/api/grupos", grupoRoutes);
app.use("/api/receitas", ReceitaRoutes);
app.use("/api/transacoes", transacaoRoutes);
app.use("/api/objetivos", objetivoRoutes);

// Rota teste simples
app.get("/", (req, res) => res.send("🚀 API rodando!"));

// Exportar para testes 
export default app;
