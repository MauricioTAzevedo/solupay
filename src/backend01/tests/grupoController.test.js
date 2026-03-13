import 'dotenv/config'; 
import request from 'supertest';
import express from 'express';
import mongoose from 'mongoose';
import GrupoController from '../src/controllers/grupoController.js';
import Grupo from '../src/models/Grupo.js';
import grupoRoutes from '../src/routes/grupoRoutes.js';

const app = express();
app.use(express.json());
app.use('/grupos', grupoRoutes);

const mockUsuarioId1 = new mongoose.Types.ObjectId().toString();
const mockUsuarioId2 = new mongoose.Types.ObjectId().toString();
const mockAdminId = new mongoose.Types.ObjectId().toString();
const mockGrupoId = new mongoose.Types.ObjectId().toString();
const MOCK_DB_ERROR = new Error('Erro no banco de dados');
const MOCK_START_DATE = new Date().toISOString();

jest.mock('../src/models/Grupo.js');

const createValidationError = (campo, mensagem) => {
    const error = new mongoose.Error.ValidationError();
    error.errors = { 
        [campo]: { 
            properties: { message: mensagem },
            message: mensagem
        } 
    };
    error._message = 'Validation failed';
    return error;
};

const createCastError = (path, value) => {
    const error = new mongoose.Error.CastError('ObjectId', value, path);
    error.path = path;
    error.value = value;
    error.stringValue = `"${value}"`;
    return error;
};

const createMongoServerError = (code = 11000) => {
    const error = new Error('MongoServerError: E11000 duplicate key error');
    error.name = 'MongoServerError';
    error.code = code;
    error.keyPattern = { _id: 1 };
    error.keyValue = { _id: mockGrupoId };
    return error;
};

describe('Testes do GrupoController', () => {
    const grupoData = {
        _nomeGrupo: 'Grupo Teste',
        _membros: [mockUsuarioId1, mockUsuarioId2],
        _descricao: 'Descrição do grupo',
        _permissoes: {
            admin: mockAdminId
        }
    };
    
    const mockGrupoDoc = {
        ...grupoData,
        _id: mockGrupoId,
        _dataCriacao: MOCK_START_DATE,
        _permissoes: {
            ...grupoData._permissoes,
            visualizacao: true,
            edicao: false
        },
        toJSON: () => ({
            ...grupoData,
            _id: mockGrupoId,
            _dataCriacao: MOCK_START_DATE,
            _permissoes: {
                ...grupoData._permissoes,
                visualizacao: true,
                edicao: false
            }
        })
    };

    const createMockQuery = (resolveValue) => ({
        populate: jest.fn().mockReturnThis(),
        then: (resolve) => resolve(resolveValue) 
    });

    beforeEach(() => {
        jest.clearAllMocks();
        Grupo.findByIdAndDelete.mockResolvedValue(mockGrupoDoc);

        Grupo.mockImplementation(function (data) {
            this._id = mockGrupoId;
            this.save = jest.fn().mockResolvedValue(mockGrupoDoc);
            return this;
        });

        Grupo.find.mockReturnValue(createMockQuery([mockGrupoDoc]));

        Grupo.findById.mockReturnValue(createMockQuery(mockGrupoDoc));

        Grupo.findByIdAndUpdate.mockReturnValue(createMockQuery(mockGrupoDoc));
    });

    describe('POST /grupos (create)', () => {
        it('deve criar um novo grupo com status 201', async () => {
            const response = await request(app)
                .post('/grupos')
                .send(grupoData)
                .expect(201);

            expect(response.body).toHaveProperty('_id', mockGrupoId);
            expect(Grupo).toHaveBeenCalledWith(expect.objectContaining(grupoData));
            expect(Grupo.findById).toHaveBeenCalledWith(mockGrupoId);
        });

        it('deve retornar 400 se dados obrigatórios estiverem faltando', async () => {
            const testesFaltantes = [
                { ...grupoData, _nomeGrupo: undefined },
                { ...grupoData, _membros: undefined },
                { ...grupoData, _permissoes: undefined },
                { ...grupoData, _permissoes: { admin: undefined } }
            ];

            for (const data of testesFaltantes) {
                const response = await request(app)
                    .post('/grupos')
                    .send(data)
                    .expect(400);

                expect(response.body.error).toBe('Dados insuficientes para criar o grupo.');
            }
        });

        it('deve retornar 400 se houver menos de 2 membros', async () => {
            const dataMembrosInsuficientes = { ...grupoData, _membros: [mockUsuarioId1] };

            const response = await request(app)
                .post('/grupos')
                .send(dataMembrosInsuficientes)
                .expect(400);

            expect(response.body.error).toBe('Dados insuficientes para criar o grupo.');
        });

        it('deve retornar 500 para ValidationError do Mongoose', async () => {
            Grupo.mockImplementation(function () {
                this.save = jest.fn().mockRejectedValue(createValidationError('_nomeGrupo', 'O nome do grupo é obrigatório'));
                return this;
            });

            const response = await request(app)
                .post('/grupos')
                .send({ ...grupoData, _nomeGrupo: ' ' })
                .expect(500);

            expect(response.body.error).toBe('Erro interno ao tentar criar o grupo.');
        });

        it('deve retornar 500 para CastError do Mongoose', async () => {
            Grupo.mockImplementation(function () {
                this.save = jest.fn().mockRejectedValue(createCastError('_membros', 'invalid_id'));
                return this;
            });

            const response = await request(app)
                .post('/grupos')
                .send({ ...grupoData, _membros: ['invalid_id', 'invalid_id2'] })
                .expect(500);

            expect(response.body.error).toBe('Erro interno ao tentar criar o grupo.');
        });

        it('deve retornar 500 para MongoServerError (duplicate key)', async () => {
            Grupo.mockImplementation(function () {
                this.save = jest.fn().mockRejectedValue(createMongoServerError(11000));
                return this;
            });

            const response = await request(app)
                .post('/grupos')
                .send(grupoData)
                .expect(500);

            expect(response.body.error).toBe('Erro interno ao tentar criar o grupo.');
        });

        it('deve retornar 500 para erro genérico do banco de dados', async () => {
            Grupo.mockImplementation(function () {
                this.save = jest.fn().mockRejectedValue(MOCK_DB_ERROR);
                return this;
            });

            const response = await request(app)
                .post('/grupos')
                .send(grupoData)
                .expect(500);

            expect(response.body.error).toBe('Erro interno ao tentar criar o grupo.');
        });
    });

    describe('GET /grupos (index)', () => {
        it('deve retornar lista de grupos com status 200', async () => {
            const mockGrupos = [
                { ...mockGrupoDoc.toJSON(), _id: new mongoose.Types.ObjectId().toString() },
                { ...mockGrupoDoc.toJSON(), _id: new mongoose.Types.ObjectId().toString() }
            ];
            Grupo.find.mockReturnValue(createMockQuery(mockGrupos));

            const response = await request(app)
                .get('/grupos')
                .expect(200);

            expect(response.body).toBeInstanceOf(Array);
            expect(response.body).toHaveLength(2);
        });

        it('deve retornar array vazio quando não houver grupos', async () => {
            Grupo.find.mockReturnValue(createMockQuery([]));

            const response = await request(app)
                .get('/grupos')
                .expect(200);

            expect(response.body).toEqual([]);
        });

        it('deve retornar 500 em caso de erro no banco de dados', async () => {
            Grupo.find.mockImplementation(() => { throw MOCK_DB_ERROR; });

            const response = await request(app)
                .get('/grupos')
                .expect(500);

            expect(response.body.error).toBe('Erro ao tentar listar os grupos.');
        });
    });

    describe('GET /grupos/:id (show)', () => {
        it('deve retornar grupo específico com status 200', async () => {
            const response = await request(app)
                .get(`/grupos/${mockGrupoId}`)
                .expect(200);

            expect(response.body).toHaveProperty('_id', mockGrupoId);
        });

        it('deve retornar 404 quando grupo não for encontrado', async () => {
            Grupo.findById.mockReturnValue(createMockQuery(null));

            const response = await request(app)
                .get(`/grupos/${mockGrupoId}`)
                .expect(404);

            expect(response.body.error).toBe('Grupo não encontrado.');
        });

        it('deve retornar 500 para CastError (ID inválido)', async () => {
            Grupo.findById.mockImplementation(() => { throw createCastError('_id', 'id_invalido_123'); });

            const response = await request(app)
                .get('/grupos/id_invalido_123')
                .expect(500);

            expect(response.body.error).toBe('Erro ao buscar o grupo.');
        });

        it('deve retornar 500 para erro genérico do banco', async () => {
            Grupo.findById.mockImplementation(() => { throw MOCK_DB_ERROR; });

            const response = await request(app)
                .get(`/grupos/${mockGrupoId}`)
                .expect(500);

            expect(response.body.error).toBe('Erro ao buscar o grupo.');
        });
    });

    describe('PUT /grupos/:id (update)', () => {
        const updateData = {
            _nomeGrupo: 'Grupo Atualizado',
            _descricao: 'Nova descrição'
        };

        it('deve atualizar grupo com sucesso', async () => {
            const mockUpdated = {
                ...mockGrupoDoc.toJSON(),
                ...updateData
            };
            Grupo.findByIdAndUpdate.mockReturnValue(createMockQuery(mockUpdated));

            const response = await request(app)
                .put(`/grupos/${mockGrupoId}`)
                .send(updateData)
                .expect(200);

            expect(response.body._nomeGrupo).toBe(updateData._nomeGrupo);
            expect(Grupo.findByIdAndUpdate).toHaveBeenCalledWith(
                mockGrupoId,
                updateData,
                { new: true, runValidators: true }
            );
        });

        it('deve retornar 404 quando grupo não existe para update', async () => {
            Grupo.findByIdAndUpdate.mockReturnValue(createMockQuery(null));

            const response = await request(app)
                .put(`/grupos/${mockGrupoId}`)
                .send(updateData)
                .expect(404);

            expect(response.body.error).toBe('Grupo não encontrado para atualizar.');
        });

        it('deve retornar 500 para ValidationError no update', async () => {
            Grupo.findByIdAndUpdate.mockImplementation(() => { throw createValidationError('_membros', 'O grupo deve ter pelo menos dois membros.'); });

            const response = await request(app)
                .put(`/grupos/${mockGrupoId}`)
                .send({ _membros: [mockUsuarioId1] })
                .expect(500);

            expect(response.body.error).toBe('Erro ao atualizar o grupo.');
        });

        it('deve retornar 500 para CastError no update', async () => {
            Grupo.findByIdAndUpdate.mockImplementation(() => { throw createCastError('_id', 'id_invalido_update'); });

            const response = await request(app)
                .put('/grupos/id_invalido_update')
                .send(updateData)
                .expect(500);

            expect(response.body.error).toBe('Erro ao atualizar o grupo.');
        });
    });

    describe('DELETE /grupos/:id (destroy)', () => {
        it('deve deletar grupo com sucesso', async () => {
            const response = await request(app)
                .delete(`/grupos/${mockGrupoId}`)
                .expect(200);

            expect(response.body.message).toBe('Grupo deletado com sucesso!');
            expect(Grupo.findByIdAndDelete).toHaveBeenCalledWith(mockGrupoId);
        });

        it('deve retornar 404 quando grupo não existe para deleção', async () => {
            Grupo.findByIdAndDelete.mockResolvedValue(null);

            const response = await request(app)
                .delete(`/grupos/${mockGrupoId}`)
                .expect(404);

            expect(response.body.error).toBe('Grupo não encontrado para deletar.');
        });

        it('deve retornar 500 para CastError na deleção', async () => {
            Grupo.findByIdAndDelete.mockRejectedValue(createCastError('_id', 'id_invalido_delete'));

            const response = await request(app)
                .delete('/grupos/id_invalido_delete')
                .expect(500);

            expect(response.body.error).toBe('Erro ao deletar o grupo.');
        });

        it('deve retornar 500 para erro genérico na deleção', async () => {
            Grupo.findByIdAndDelete.mockRejectedValue(MOCK_DB_ERROR);

            const response = await request(app)
                .delete(`/grupos/${mockGrupoId}`)
                .expect(500);

            expect(response.body.error).toBe('Erro ao deletar o grupo.');
        });
    });

    describe('Testes de Integração', () => {
        it('deve manter consistência entre create e index', async () => {
            await request(app)
                .post('/grupos')
                .send(grupoData)
                .expect(201);

            Grupo.find.mockReturnValue(createMockQuery([mockGrupoDoc]));

            const response = await request(app)
                .get('/grupos')
                .expect(200);

            expect(response.body).toHaveLength(1);
            expect(response.body[0]).toHaveProperty('_id', mockGrupoId);
        });

        it('deve refletir update no show', async () => {
            const novoNome = 'Novo Nome Grupo';
            const updatedDoc = {
                ...mockGrupoDoc.toJSON(),
                _nomeGrupo: novoNome
            };
            
            Grupo.findByIdAndUpdate.mockReturnValue(createMockQuery(updatedDoc));
            Grupo.findById.mockReturnValue(createMockQuery(updatedDoc));

            await request(app)
                .put(`/grupos/${mockGrupoId}`)
                .send({ _nomeGrupo: novoNome })
                .expect(200);

            const response = await request(app)
                .get(`/grupos/${mockGrupoId}`)
                .expect(200);

            expect(response.body._nomeGrupo).toBe(novoNome);
        });

        it('deve remover grupo do index após delete', async () => {
            await request(app)
                .delete(`/grupos/${mockGrupoId}`)
                .expect(200);

            Grupo.find.mockReturnValue(createMockQuery([]));

            const response = await request(app)
                .get('/grupos')
                .expect(200);

            expect(response.body).toEqual([]);
        });
    });

    describe('Validações de Domínio', () => {
        it('deve aceitar grupo com mais de 2 membros', async () => {
            const dataMaisMembros = { ...grupoData, _membros: [mockUsuarioId1, mockUsuarioId2, new mongoose.Types.ObjectId().toString()] };
            
            await request(app)
                .post('/grupos')
                .send(dataMaisMembros)
                .expect(201);
        });

        it('deve aceitar grupo sem descrição (opcional)', async () => {
            const dataSemDescricao = { ...grupoData };
            delete dataSemDescricao._descricao;

            await request(app)
                .post('/grupos')
                .send(dataSemDescricao)
                .expect(201);
        });

        it('deve aceitar permissões customizadas', async () => {
            const dataPermissoes = { 
                ...grupoData, 
                _permissoes: { 
                    admin: mockAdminId, 
                    visualizacao: false, 
                    edicao: true 
                } 
            };

            await request(app)
                .post('/grupos')
                .send(dataPermissoes)
                .expect(201);
        });
    });
});