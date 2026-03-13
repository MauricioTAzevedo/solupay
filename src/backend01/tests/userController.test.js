import { createUser, getUsers, updateUser, deleteUser } from "../src/controllers/userController.js";
import Usuario from "../src/models/User.js";
import bcrypt from "bcrypt";

jest.mock("../src/models/User.js");
jest.mock("bcrypt");

beforeAll(() => {
    jest.spyOn(console, 'log').mockImplementation(() => { });
    jest.spyOn(console, 'error').mockImplementation(() => { });
});

describe("/GET getUsers", () => {
    let req, res;

    beforeEach(() => {
        req = {};
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };
    });

    it("deve retornar TODOS os usuários do banco", async () => {
        const usuariosMock = [
            { _id: "1", nome: "Maria", email: "maria@test.com" },
            { _id: "2", nome: "Emilly", email: "emilly@test.com" }
        ];
        Usuario.find.mockResolvedValue(usuariosMock);

        await getUsers(req, res);

        expect(res.json).toHaveBeenCalledWith(usuariosMock);
    });

    it("deve retornar 500 caso ocorra erro em getUsers", async () => {
        Usuario.find.mockRejectedValue(new Error("Erro interno"));

        await getUsers(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ error: "Erro ao buscar usuários" });
    });
});

describe("/POST createUser", () => {
    let req, res;

    beforeEach(() => {
        req = {
            body: { nome: "Maria", email: "maria@test.com", senha: "123456" }
        };
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };
    });

    it("deve criar usuário com sucesso", async () => {
        const fakeUser = {
            toObject: () => ({ _id: "abc123", nome: "Maria", email: "maria@test.com", senha: "hashed" })
        };
        bcrypt.hash.mockResolvedValue("hashed");
        Usuario.create.mockResolvedValue(fakeUser);

        await createUser(req, res);

        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith({
            _id: "abc123",
            nome: "Maria",
            email: "maria@test.com"
        });
    });

    it.each([
        [{ email: "maria@test.com", senha: "123456" }],
        [{ nome: "Maria", senha: "123456" }],
        [{ nome: "Maria", email: "maria@test.com" }]
    ])("deve retornar 400 quando algum campo obrigatório não estiver preenchido", async (body) => {
        req.body = body;
        await createUser(req, res);
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ error: "Todos os campos são obrigatórios" });
    });

    it("deve retornar 400 caso ocorra erro interno em createUser", async () => {
        bcrypt.hash.mockRejectedValue(new Error("Erro interno"));
        await createUser(req, res);
        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ error: "Erro interno" });
    });

});


describe("/PATCH updateUser", async => {
    let req, res

    beforeEach(() => {
        req = {
            params: { id: "123" },
            body: {
                nome: "Maria Atualizada",
                email: "maria.atualizada@test.com"
            }
        };

        res = {
            status: jest.fn(() => res),
            json: jest.fn(),
        };
    })
    it("deve atualizar apenas o nome quando apenas nome for fornecido", async () => {
        req.body = { nome: "Novo Nome" };

        const usuarioAtualizadoMock = {
            _id: "123",
            nome: "Novo Nome",
            email: "maria@test.com",
            senha: "senhaAntiga",
            toObject: jest.fn().mockReturnValue({
                _id: "123",
                nome: "Novo Nome",
                email: "maria@test.com",
                senha: "senhaAntiga"
            })
        };

        Usuario.findByIdAndUpdate.mockResolvedValue(usuarioAtualizadoMock);

        await updateUser(req, res);

        expect(Usuario.findByIdAndUpdate).toHaveBeenCalledWith(
            "123",
            { nome: "Novo Nome" },
            { new: true, runValidators: true }
        );
    });

    it("deve atualizar apenas a senha quando apenas senha for fornecida", async () => {
        req.body = { senha: "novaSenha123" };
        bcrypt.hash.mockResolvedValue("senhaCriptografada");

        const usuarioAtualizadoMock = {
            _id: "123",
            nome: "Maria",
            email: "maria@test.com",
            senha: "senhaCriptografada",
            toObject: jest.fn().mockReturnValue({
                _id: "123",
                nome: "Maria",
                email: "maria@test.com",
                senha: "senhaCriptografada"
            })
        };

        Usuario.findByIdAndUpdate.mockResolvedValue(usuarioAtualizadoMock);

        await updateUser(req, res);

        expect(bcrypt.hash).toHaveBeenCalledWith("novaSenha123", 10);
        expect(Usuario.findByIdAndUpdate).toHaveBeenCalledWith(
            "123",
            { senha: "senhaCriptografada" },
            { new: true, runValidators: true }
        );
    });

    it("deve retornar 404 quando usuário não for encontrado", async () => {
        Usuario.findByIdAndUpdate.mockResolvedValue(null);

        await updateUser(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ error: "Usuário não encontrado" });
    });

    it("deve retornar 400 em caso de erro na atualização", async () => {
        const erroValidacao = new Error("Email inválido");
        Usuario.findByIdAndUpdate.mockRejectedValue(erroValidacao);

        await updateUser(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ error: "Email inválido" });
    });

})

describe("/DELETE deleteUser", () => {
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
        const usuarioDeletadoMock = {
            _id: "123",
            nome: "Maria",
            email: "maria@test.com"
        };

        Usuario.findByIdAndDelete.mockResolvedValue(usuarioDeletadoMock);

        await deleteUser(req, res);

        expect(Usuario.findByIdAndDelete).toHaveBeenCalledWith("123");
        expect(res.json).toHaveBeenCalledWith({ message: "Usuário deletado" });
        expect(res.status).not.toHaveBeenCalled();
    });

    it("deve retornar 404 quando usuário não for encontrado", async () => {
        Usuario.findByIdAndDelete.mockResolvedValue(null);

        await deleteUser(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ error: "Usuário não encontrado" });
    });

    it("deve retornar 400 em caso de erro na exclusão", async () => {
        const erroMock = new Error("Erro no banco de dados");
        Usuario.findByIdAndDelete.mockRejectedValue(erroMock);

        await deleteUser(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ error: "Erro no banco de dados" });
    });

    it("deve lidar com ID inválido formatado", async () => {
        req.params.id = "id_invalido";

        const erroMock = new Error("ID inválido");
        Usuario.findByIdAndDelete.mockRejectedValue(erroMock);

        await deleteUser(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ error: "ID inválido" });
    });
});
