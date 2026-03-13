import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/database.js";
import relatoriosRoutes from "./routes/relatoriosRoutes.js";
import indicadoresRoutes from "./routes/indicadoresRoutes.js";
import dashboardsRoutes from "./routes/dashboardsRoutes.js"
import cors from "cors";

dotenv.config();

const app = express();
const PORT = process.env.PORT;

app.use(cors());
app.use(express.json());

app.use("/api/relatorios", relatoriosRoutes);
app.use("/api/indicadores", indicadoresRoutes);
app.use("/api/dashboards", dashboardsRoutes);

app.get("/", (req, res) => res.send("📊 Backend Analítico rodando!"));

if (process.env.NODE_ENV !== "test") {
  connectDB()
    .then(() => {
      app.listen(PORT, () =>
        console.log(`📊 Backend Analítico rodando em http://localhost:${PORT}`)
      )
    }).catch(error => {
      console.log("Erro ao conectar no banco:", error)
      process.exit(1)
    })
}
