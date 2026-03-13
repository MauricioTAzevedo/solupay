import request from "supertest";
import express from "express";


jest.mock("../src/models/Categoria.js", () => {

    const mockFind = jest.fn();
    const mockFindById = jest.fn();
    const mockFindByIdExec = jest.fn();
    return {
        __esModule: true,
        default: {
            find: mockFind,
            findById: jest.fn(() => ({ exec: mockFindByIdExec })),
            findByIdAndUpdate: jest.fn(),
            findByIdAndDelete: jest.fn(),
            create: jest.fn(),
            deleteMany: jest.fn()
        }
    };
});

import { categoriaController } from "../src/controllers/categoriaController.js";
import Categoria from "../src/models/Categoria.js";

const app = express();
app.use(express.json());
app.get("/categorias", categoriaController.listarCategoria);
app.post("/categorias", categoriaController.criarCategoria);
app.put("/categorias/:id", categoriaController.editarCategoria);
app.delete("/categorias/:id", categoriaController.excluirCategoria);


describe("API de Categorias", () => {
    beforeEach(() => {

        Categoria.find = jest.fn();
        Categoria.create = jest.fn();
        Categoria.findByIdAndUpdate = jest.fn();
        Categoria.findByIdAndDelete = jest.fn();
        if (Categoria.find.mock) Categoria.find.mockClear();
        if (Categoria.create.mock) Categoria.create.mockClear();
        if (Categoria.findByIdAndUpdate.mock) Categoria.findByIdAndUpdate.mockClear();
        if (Categoria.findByIdAndDelete.mock) Categoria.findByIdAndDelete.mockClear();
    }); ""

    describe("GET /categorias - listarCategoria", () => {

        it("Deve listar todas as categorias", async () => {
            const categoriasMock = [
                {
                    _id: "507f1f77bcf86cd799439019",
                    nomeCategoria: "Renda fixa",
                    tipoCategoria: "Salário",
                    createdAt: "2025-10-04T00:00:00.000Z"
                },
                {
                    _id: "407f1f77bcf86cd799439019",
                    nomeCategoria: "Renda fixa",
                    tipoCategoria: "VR",
                    createdAt: "2025-10-03T00:00:00.000Z"
                }
            ];

            Categoria.find.mockResolvedValue(categoriasMock);
            const res = await request(app).get("/categorias");
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.count).toBe(2);
            expect(res.body.categorias).toEqual(categoriasMock);
            expect(Categoria.find).toHaveBeenCalledTimes(1);
            expect(Categoria.find).toHaveBeenCalledWith();
        });

        it("Deve retornar array vazio quando não houver categorias", async () => {

            Categoria.find.mockResolvedValue([]);
            const res = await request(app).get("/categorias");
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.count).toBe(0);
            expect(res.body.categorias).toEqual([]);
            expect(Categoria.find).toHaveBeenCalledTimes(1);
            expect(Categoria.find).toHaveBeenCalledWith();
        });

        it("Deve retornar 500 em caso de erro no banco de dados", async () => {
            const error = new Error("Erro de conexão com o BD");
            Categoria.find.mockRejectedValue(error);
            const res = await request(app).get("/categorias");
            expect(res.status).toBe(500);
            expect(res.body).toHaveProperty("error");
            expect(res.body.error).toBe("Erro interno ao buscar categorias");
            expect(res.body.details).toBe(error.message);
            expect(Categoria.find).toHaveBeenCalledTimes(1);
            expect(Categoria.find).toHaveBeenCalledWith();
        });

        describe("POST /categorias - criarCategoria", () => {
            it("Deve criar uma categoria com sucesso", async () => {
                const categoriasMock =
                {
                    _id: "507f1f77bcf86cd799439019",
                    nomeCategoria: "Renda fixa",
                    tipoCategoria: "Salário"
                };

                Categoria.create.mockResolvedValue(categoriasMock);

                const res = await request(app)
                    .post("/categorias")
                    .send({
                        nomeCategoria: "Renda fixa",
                        tipoCategoria: "Salário"
                    });

                expect(res.status).toBe(201);
                expect(res.body.success).toBe(true);
                expect(Categoria.create).toHaveBeenCalledWith({
                    nomeCategoria: "Renda fixa",
                    tipoCategoria: "Salário"
                });
            });

            it("Deve retornar erro 400 se faltar campos obrigatórios", async () => {
                const res = await request(app)
                    .post("/categorias")
                    .send({
                        nomeCategoria: "Renda fixa",
                        //tipoCategoria faltando
                    });

                expect(res.status).toBe(400);
                expect(res.body).toHaveProperty("error");
                expect(Categoria.create).not.toHaveBeenCalled();
            });

            it("Deve retornar erro 400 se a categoria já existe", async () => {
                const erroDuplicacao = new Error("Duplicata");
                erroDuplicacao.code = 11000;

                Categoria.create.mockRejectedValue(erroDuplicacao);

                const res = await request(app)
                    .post("/categorias")
                    .send({
                        nomeCategoria: "Renda fixa",
                        tipoCategoria: "Salário"
                    });

                expect(res.status).toBe(400);
                expect(res.body.error).toBe("Categoria já existe");
            });
        });

        describe("PUT /categorias/:id - editarCategoria", () => {
            it("Deve editar a categoria com sucesso", async () => {
                const categoriaAtualizadaMock = {
                    _id: "507f1f77bcf86cd799439019",
                    nomeCategoria: "Renda fixa Editada",
                    tipoCategoria: "Salário"
                }

                Categoria.findByIdAndUpdate.mockResolvedValue(categoriaAtualizadaMock);

                const res = await request(app)
                    .put("/categorias/507f1f77bcf86cd799439019")
                    .send({ nomeCategoria: "Renda fixa Editada" });

                expect(res.status).toBe(200);
                expect(res.body.success).toBe(true);
                expect(Categoria.findByIdAndUpdate).toHaveBeenCalledWith(
                    "507f1f77bcf86cd799439019",
                    { nomeCategoria: "Renda fixa Editada" },
                    { new: true, runValidators: true }
                );
            });

            it("Deve retornar erro 404 se a categoria não existe", async () => {
                Categoria.findByIdAndUpdate.mockResolvedValue(null);

                const res = await request(app)
                    .put("/categorias/999")
                    .send({
                        nomeCategoria: "Inexistente"
                    });

                expect(res.status).toBe(404);
                expect(res.body.error).toBe("Categoria não encontrada");
            });

            it("Deve retornar erro 400 se o ID for inválido", async () => {
                const erroCast = new Error("CastError");
                erroCast.name = "CastError";

                Categoria.findByIdAndUpdate.mockRejectedValue(erroCast);

                const res = await request(app)
                    .put("/categorias/id_invalido")
                    .send({
                        nomeCategoria: "teste"

                    })

                expect(res.status).toBe(400);
                expect(res.body.error).toBe("ID da categoria inválido");
            });
        });

        describe("DELETE /categorias/:id - excluirCategoria", () => {
            it("Deve excluir uma categoria com sucesso", async () => {
                const categoriaExcluidaMock = {
                    _id: "407f1f77bcf86cd799439019",
                    nomeCategoria: "Renda fixa",
                    tipoCategoria: "Vale alimentação",
                }

                Categoria.findByIdAndDelete.mockResolvedValue(categoriaExcluidaMock);

                const res = await request(app).delete("/categorias/407f1f77bcf86cd799439019");

                expect(res.status).toBe(200);
                expect(res.body.success).toBe(true);
                expect(Categoria.findByIdAndDelete).toHaveBeenCalledWith("407f1f77bcf86cd799439019");

            });

            it("Deve retornar erro 404 se tentar excluir categoria inexistente", async () => {
                Categoria.findByIdAndDelete.mockResolvedValue(null);

                const res = await request(app).delete("/categorias/998");

                expect(res.status).toBe(404);
                expect(res.body.error).toBe("Categoria não encontrada");
            });
        });
    });
});