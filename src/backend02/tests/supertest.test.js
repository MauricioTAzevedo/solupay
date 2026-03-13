import request from "supertest";
import app from "../src/app.js";

describe("Rotas básicas", () => {
    it("GET / deve retornar mensagem inicial", async () => {
        const res = await request(app).get("/");
        expect(res.statusCode).toBe(200);
        expect(res.text).toBe("📊 Backend Analítico rodando!");
    });

    it("GET /health deve retornar status OK", async () => {
        const res = await request(app).get("/health");
        expect(res.statusCode).toBe(200);
        expect(res.body.status).toBe("OK");
    });
});
