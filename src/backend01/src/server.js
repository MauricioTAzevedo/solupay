// src/backend01/src/server.js
import app from "./app.js";
import dotenv from "dotenv";
import connectDB from "./config/database.js";
import { swaggerUi, swaggerSpec } from "./config/swagger.js";

dotenv.config();

const PORT = process.env.PORT || 4000;

app.get("/", (req, res) => res.send("🚀 API rodando!"));

const routeList = app._router && app._router.stack
  ? app._router.stack
    .filter(r => r.route)
    .map(r => {
      const methods = Object.keys(r.route.methods).join(",").toUpperCase();
      return `${methods} ${r.route.path}`;
    })
  : [];
console.log("Rotas registradas (pre-list):\n", routeList.join("\n"));

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

if (process.env.NODE_ENV !== "test") {
  connectDB()
    .then(() => {
      app.listen(PORT, () =>
        console.log(`💾 Servidor rodando em http://localhost:${PORT}`)
      );
    })
    .catch((err) => {
      console.error("Erro ao conectar DB:", err);
    });
}