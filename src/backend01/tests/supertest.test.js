import request from "supertest";
import app from "../src/app.js";


describe("Testes básicos da API", () => {
    it("GET / deve retornar mensagem inicial", async () => {
        const res = await request(app).get("/");
        expect(res.status).toBe(200);
        expect(res.text).toBe("🚀 API rodando!");
    });

});
