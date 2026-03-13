import { createObjetivo, deleteObjetivo, updateObjetivo } from "../src/controllers/objetivoController.js";
import Objetivo from "../src/models/Objetivo.js";

jest.mock("../src/models/Objetivo.js");

describe("createObjetivo unitário", () => {
    let req, res;
    beforeAll(() => {
        jest.spyOn(console, 'log').mockImplementation(() => { });
        jest.spyOn(console, 'error').mockImplementation(() => { });
    });

    beforeEach(() => {
        req = {
            body: {
                _idUsuario: "68ddc2d5995e89fdf2c25565",
                tituloObj: "aprender frances",
                valorAlvo: 100,
                valorAtual: 0
            }
        };

        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
    });

    it("deve criar objetivo e retornar status 201", async () => {
        const fakeObjetivo = {
            _id: "abc123",
            ...req.body,
            objAlcancado: false,
        };

        Objetivo.create.mockResolvedValue(fakeObjetivo);

        await createObjetivo(req, res);

        expect(Objetivo.create).toHaveBeenCalledWith(expect.objectContaining({
            _idUsuario: "68ddc2d5995e89fdf2c25565",
            tituloObj: "aprender frances",
            valorAlvo: 100,
            valorAtual: 0,

        }));

        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith({ objetivo: fakeObjetivo });
    });

    it("deve retornar 400 caso falte o título", async () => {
        req.body = { _idUsuario: "68ddc2d5995e89fdf2c25565", valorAlvo: 100 };

        await createObjetivo(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            error: "O objetivo deve ter um título e valor a ser alcançado",
        });
    });

    it("deve retornar 400 caso falte o valorAlvo", async () => {
        req.body = { _idUsuario: "68ddc2d5995e89fdf2c25565", tituloObj: "aprender frances" };

        await createObjetivo(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            error: "O objetivo deve ter um título e valor a ser alcançado",
        });
    });

    it("deve retornar 500 caso ocorra algum erro interno", async () => {
        Objetivo.create.mockRejectedValue(new Error("Erro interno de teste"));
        await createObjetivo(req, res)
        expect(res.status).toHaveBeenCalledWith(500)
        expect(res.json).toHaveBeenCalledWith({ error: "Erro ao criar objetivo" })
    })

});

describe("/PATCH updateObjetivo", () => {
    let req, res;

    beforeEach(() => {
        req = {
            params: { id: "123" },
            body: {}
        };

        res = {
            status: jest.fn(() => res),
            json: jest.fn()
        };
    });

    it("deve atualizar apenas o título quando fornecido", async () => {
        req.body = { tituloObj: "Novo Título" };

        const objetivoAtualizadoMock = {
            _id: "123",
            tituloObj: "Novo Título",
            valorAtual: 1000,
            valorAlvo: 5000,
            dataTerminoObj: "2024-06-30",
            toObject: jest.fn().mockReturnValue({
                _id: "123",
                tituloObj: "Novo Título",
                valorAtual: 1000,
                valorAlvo: 5000,
                dataTerminoObj: "2024-06-30"
            })
        };

        Objetivo.findByIdAndUpdate.mockResolvedValue(objetivoAtualizadoMock);

        await updateObjetivo(req, res);

        expect(Objetivo.findByIdAndUpdate).toHaveBeenCalledWith(
            "123",
            { tituloObj: "Novo Título" },
            { new: true, runValidators: true }
        );
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            data: objetivoAtualizadoMock,
            message: "Objetivo atualizado com sucesso",
            success: true
        });
    });

    it("deve atualizar apenas o valorAtual quando fornecido", async () => {
        req.body = { valorAtual: 3000 };

        const objetivoAtualizadoMock = {
            _id: "123",
            tituloObj: "Título Antigo",
            valorAtual: 3000,
            valorAlvo: 5000,
            dataTerminoObj: "2024-06-30",
            toObject: jest.fn().mockReturnValue({
                _id: "123",
                tituloObj: "Título Antigo",
                valorAtual: 3000,
                valorAlvo: 5000,
                dataTerminoObj: "2024-06-30"
            })
        };

        Objetivo.findByIdAndUpdate.mockResolvedValue(objetivoAtualizadoMock);

        await updateObjetivo(req, res);

        expect(Objetivo.findByIdAndUpdate).toHaveBeenCalledWith(
            "123",
            { valorAtual: 3000 },
            { new: true, runValidators: true }
        );
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            data: objetivoAtualizadoMock,
            message: "Objetivo atualizado com sucesso",
            success: true
        });
    });

    // add obj nao encontrado 
});

describe("deleteObjetivo testes unitários", () => {
    let req, res;

    beforeEach(() => {
        jest.clearAllMocks();

        req = {
            params: { id: "123" }
        };

        res = {
            status: jest.fn(() => res),
            json: jest.fn(),
        };
    });

    it("deve excluir o usuário quando solicitado", async () => {
        const objetivoDeletadoMock = {
            _id: "123",
            nome: "Maria",
            email: "maria@test.com"
        };

        Objetivo.findByIdAndDelete.mockResolvedValue(objetivoDeletadoMock);

        await deleteObjetivo(req, res);

        expect(Objetivo.findByIdAndDelete).toHaveBeenCalledWith("123");
        expect(res.json).toHaveBeenCalledWith({ message: "Objetivo deletado" });
        expect(res.status).not.toHaveBeenCalled();
    });

    it("deve retornar 404 quando objetivo não for encontrado", async () => {
        Objetivo.findByIdAndDelete.mockResolvedValue(null);

        await deleteObjetivo(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ error: "Objetivo não encontrado" });
    });

    it("deve retornar 400 em caso de erro na exclusão", async () => {
        const erroMock = new Error("Erro ao deletar objetivo");
        Objetivo.findByIdAndDelete.mockRejectedValue(erroMock);

        await deleteObjetivo(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ error: "Erro ao deletar objetivo" });
    });
})