import 'dotenv/config';
import request from 'supertest';
import express from 'express';
import mongoose from 'mongoose';
import { MongoServerError } from 'mongodb';
import InvestimentoController from '../src/controllers/investimentoController.js';
import Investimento from '../src/models/Investimento.js';
import ContaBancaria from '../src/models/ContaBancaria.js';
import Objetivo from '../src/models/Objetivo.js';
import investimentoRoutes from '../src/routes/investimentoRoutes.js';

const app = express();
app.use(express.json());
app.use('/investimentos', investimentoRoutes);
app.post('/investimentos/:id/resgatar', InvestimentoController.resgatar);

const mockUsuarioId = new mongoose.Types.ObjectId().toString();
const mockOutroUsuarioId = new mongoose.Types.ObjectId().toString();
const mockContaId = new mongoose.Types.ObjectId().toString();
const mockOutraContaId = new mongoose.Types.ObjectId().toString();
const mockInvestimentoId = new mongoose.Types.ObjectId().toString();
const mockObjetivoId = new mongoose.Types.ObjectId().toString();
const MOCK_DB_ERROR = new Error('Erro no banco de dados');
const MOCK_START_DATE = new Date().toISOString();

jest.mock('../src/models/Investimento.js');
jest.mock('../src/models/ContaBancaria.js');
jest.mock('../src/models/Objetivo.js');

const createValidationError = (campo, mensagem) => {
    const error = new mongoose.Error.ValidationError();
    error.errors = { [campo]: { message: mensagem } };
    return error;
};

const createCastError = (path, value) => {
    const error = new mongoose.Error.CastError('ObjectId', value, path);
    error.path = path;
    error.value = value;
    return error;
};

const createMongoServerError = (code = 11000) => {
    return new MongoServerError({ code, errmsg: 'Duplicate key error' });
};

describe('Testes do InvestimentoController', () => {
    const investData = {
        _idUsuario: mockUsuarioId,
        _idContaBancaria: mockContaId,
        _tipoInvestimento: 'CDB',
        _valor: 1000.50,
        _dataVencimento: '2025-12-31',
        _rendimento: 5.25
    };
    
    const mockContaDoc = {
        _id: mockContaId,
        status: 'ativa',
        _idUsuario: { toString: () => mockUsuarioId }
    };

    const mockContaInativaDoc = {
        _id: mockContaId,
        status: 'inativa',
        _idUsuario: { toString: () => mockUsuarioId }
    };

    const mockContaOutroUsuarioDoc = {
        _id: mockContaId,
        status: 'ativa',
        _idUsuario: { toString: () => mockOutroUsuarioId }
    };
    
    const mockObjetivoDoc = {
        _id: mockObjetivoId,
        _idUsuario: { toString: () => mockUsuarioId },
        valorAtual: 1000,
        valorAlvo: 5000,
        objAlcancado: false,
        save: jest.fn().mockResolvedValue(true)
    };

    const mockInvestimentoDoc = {
        ...investData,
        _id: mockInvestimentoId,
        _valor: mongoose.Types.Decimal128.fromString(investData._valor.toString()),
        _rendimento: mongoose.Types.Decimal128.fromString(investData._rendimento.toString()),
        _dataInicio: MOCK_START_DATE,
        _status: 'Ativo',
        toJSON: () => ({
            ...investData,
            _id: mockInvestimentoId,
            _dataInicio: MOCK_START_DATE,
            _status: 'Ativo'
        })
    };

    beforeEach(() => {
        jest.clearAllMocks();
        Investimento.create.mockResolvedValue(mockInvestimentoDoc);
        Investimento.find.mockReturnValue({ populate: jest.fn().mockReturnValue({ populate: jest.fn().mockResolvedValue([mockInvestimentoDoc]) }) });
        Investimento.findById.mockReturnValue({ populate: jest.fn().mockReturnValue({ populate: jest.fn().mockResolvedValue(mockInvestimentoDoc) }) });
        Investimento.findByIdAndUpdate.mockResolvedValue(mockInvestimentoDoc);
        Investimento.findByIdAndDelete.mockResolvedValue(mockInvestimentoDoc);
        ContaBancaria.findById.mockResolvedValue(mockContaDoc);
        Objetivo.findById.mockResolvedValue(mockObjetivoDoc);
    });

    describe('POST /investimentos (create)', () => {
        it('deve criar um novo investimento com status 201', async () => {
            const response = await request(app)
                .post('/investimentos')
                .send(investData)
                .expect(201);

            expect(response.body).toHaveProperty('_id', mockInvestimentoId);
            expect(Investimento.create).toHaveBeenCalledWith(expect.objectContaining({ _tipoOperacao: 'Aplicacao' }));
        });

        it('deve retornar 400 se dados obrigatórios estiverem faltando', async () => {
            const testesFaltantes = [
                { ...investData, _idUsuario: undefined },
                { ...investData, _idContaBancaria: undefined },
                { ...investData, _tipoInvestimento: undefined },
                { ...investData, _valor: undefined }
            ];

            for (const data of testesFaltantes) {
                const response = await request(app)
                    .post('/investimentos')
                    .send(data)
                    .expect(400);

                expect(response.body.error).toBe('Dados insuficientes para criar o investimento.');
            }
        });

        it('deve retornar 400 se conta bancária não for encontrada', async () => {
            ContaBancaria.findById.mockResolvedValue(null);

            const response = await request(app)
                .post('/investimentos')
                .send(investData)
                .expect(400);

            expect(response.body.error).toBe('Conta bancária inválida, não pertence ao usuário ou inativa.');
        });

        it('deve retornar 400 se conta bancária não pertence ao usuário', async () => {
            ContaBancaria.findById.mockResolvedValue(mockContaOutroUsuarioDoc);

            const response = await request(app)
                .post('/investimentos')
                .send(investData)
                .expect(400);

            expect(response.body.error).toBe('Conta bancária inválida, não pertence ao usuário ou inativa.');
        });

        it('deve retornar 400 se conta bancária estiver inativa', async () => {
            ContaBancaria.findById.mockResolvedValue(mockContaInativaDoc);

            const response = await request(app)
                .post('/investimentos')
                .send(investData)
                .expect(400);

            expect(response.body.error).toBe('Conta bancária inválida, não pertence ao usuário ou inativa.');
        });

        it('deve retornar 500 para ValidationError do Mongoose', async () => {
            Investimento.create.mockRejectedValue(createValidationError('_valor', 'Valor deve ser positivo.'));

            const response = await request(app)
                .post('/investimentos')
                .send({ ...investData, _valor: -100 })
                .expect(500);

            expect(response.body.error).toBe('Ocorreu um erro no servidor ao tentar criar o investimento.');
        });

        it('deve retornar 500 para CastError do Mongoose', async () => {
            ContaBancaria.findById.mockRejectedValue(createCastError('_idContaBancaria', 'invalid_id'));

            const response = await request(app)
                .post('/investimentos')
                .send({ ...investData, _idContaBancaria: 'invalid_id' })
                .expect(500);

            expect(response.body.error).toBe('Ocorreu um erro no servidor ao tentar criar o investimento.');
        });

        it('deve retornar 500 para MongoServerError (duplicate key)', async () => {
            Investimento.create.mockRejectedValue(createMongoServerError(11000));

            const response = await request(app)
                .post('/investimentos')
                .send(investData)
                .expect(500);

            expect(response.body.error).toBe('Ocorreu um erro no servidor ao tentar criar o investimento.');
        });

        it('deve retornar 500 para erro genérico do banco de dados', async () => {
            Investimento.create.mockRejectedValue(MOCK_DB_ERROR);

            const response = await request(app)
                .post('/investimentos')
                .send(investData)
                .expect(500);

            expect(response.body.error).toBe('Ocorreu um erro no servidor ao tentar criar o investimento.');
        });
    });

    describe('GET /investimentos (index)', () => {
        it('deve retornar lista de investimentos com status 200', async () => {
            const mockInvestimentos = [
                { ...mockInvestimentoDoc.toJSON(), _id: new mongoose.Types.ObjectId() },
                { ...mockInvestimentoDoc.toJSON(), _id: new mongoose.Types.ObjectId() }
            ];
            Investimento.find.mockReturnValue({ populate: jest.fn().mockReturnValue({ populate: jest.fn().mockResolvedValue(mockInvestimentos) }) });

            const response = await request(app)
                .get('/investimentos')
                .expect(200);

            expect(response.body).toBeInstanceOf(Array);
            expect(response.body).toHaveLength(2);
        });

        it('deve retornar array vazio quando não houver investimentos', async () => {
            Investimento.find.mockReturnValue({ populate: jest.fn().mockReturnValue({ populate: jest.fn().mockResolvedValue([]) }) });

            const response = await request(app)
                .get('/investimentos')
                .expect(200);

            expect(response.body).toEqual([]);
        });

        it('deve chamar Investimento.find sem filtros, mas com populate', async () => {
            await request(app)
                .get('/investimentos?_idUsuario=123&tipo=CDB')
                .expect(200);

            expect(Investimento.find).toHaveBeenCalledWith();
        });

        it('deve retornar 500 em caso de erro no banco de dados', async () => {
            Investimento.find.mockReturnValue({
                populate: jest.fn().mockReturnValue({
                    populate: jest.fn().mockRejectedValue(MOCK_DB_ERROR)
                })
            });

            const response = await request(app)
                .get('/investimentos')
                .expect(500);

            expect(response.body.error).toBe('Ocorreu um erro no servidor ao tentar listar os investimentos.');
        });
    });

    describe('GET /investimentos/:id (show)', () => {
        it('deve retornar investimento específico com status 200', async () => {
            const response = await request(app)
                .get(`/investimentos/${mockInvestimentoId}`)
                .expect(200);

            expect(response.body).toHaveProperty('_id', mockInvestimentoId);
        });

        it('deve retornar 404 quando investimento não for encontrado', async () => {
            Investimento.findById.mockReturnValue({ populate: jest.fn().mockReturnValue({ populate: jest.fn().mockResolvedValue(null) }) });

            const response = await request(app)
                .get(`/investimentos/${mockInvestimentoId}`)
                .expect(404);

            expect(response.body.error).toBe('Investimento não encontrado.');
        });

        it('deve retornar 500 para CastError (ID inválido)', async () => {
            const invalidId = 'id_invalido_123';
            Investimento.findById.mockReturnValue({
                populate: jest.fn().mockReturnValue({
                    populate: jest.fn().mockRejectedValue(createCastError('_id', invalidId))
                })
            });

            const response = await request(app)
                .get(`/investimentos/${invalidId}`)
                .expect(500);

            expect(response.body.error).toBe('Erro ao buscar o investimento.');
        });

        it('deve retornar 500 para erro genérico do banco', async () => {
            Investimento.findById.mockReturnValue({
                populate: jest.fn().mockReturnValue({
                    populate: jest.fn().mockRejectedValue(MOCK_DB_ERROR)
                })
            });

            const response = await request(app)
                .get(`/investimentos/${mockInvestimentoId}`)
                .expect(500);

            expect(response.body.error).toBe('Erro ao buscar o investimento.');
        });
    });

    describe('PUT /investimentos/:id (update)', () => {
        const updateData = {
            _tipoInvestimento: 'Tesouro Direto',
            _valor: 1500.75,
            _rendimento: 6.5
        };

        it('deve atualizar investimento com sucesso', async () => {
            const mockUpdated = {
                ...mockInvestimentoDoc.toJSON(),
                ...updateData
            };
            Investimento.findById.mockResolvedValue(mockInvestimentoDoc);
            Investimento.findByIdAndUpdate.mockResolvedValue(mockUpdated);

            const response = await request(app)
                .put(`/investimentos/${mockInvestimentoId}`)
                .send(updateData)
                .expect(200);

            expect(response.body._tipoInvestimento).toBe(updateData._tipoInvestimento);
            expect(Investimento.findByIdAndUpdate).toHaveBeenCalledWith(
                mockInvestimentoId,
                updateData,
                { new: true, runValidators: true }
            );
        });

        it('deve validar conta bancária se for fornecida no update', async () => {
            const updateComConta = {
                ...updateData,
                _idContaBancaria: mockOutraContaId,
                _idUsuario: mockUsuarioId
            };

            const novaContaMock = {
                _id: mockOutraContaId,
                status: 'ativa',
                _idUsuario: { toString: () => mockUsuarioId }
            };
            Investimento.findById.mockResolvedValue(mockInvestimentoDoc);
            ContaBancaria.findById.mockResolvedValue(novaContaMock);

            await request(app)
                .put(`/investimentos/${mockInvestimentoId}`)
                .send(updateComConta)
                .expect(200);

            expect(ContaBancaria.findById).toHaveBeenCalledWith(mockOutraContaId);
        });

        it('deve retornar 400 se conta bancária no update for inválida', async () => {
            const updateComConta = {
                ...updateData,
                _idContaBancaria: mockOutraContaId,
                _idUsuario: mockUsuarioId
            };
            
            Investimento.findById.mockResolvedValue(mockInvestimentoDoc);
            ContaBancaria.findById.mockResolvedValue(null);

            const response = await request(app)
                .put(`/investimentos/${mockInvestimentoId}`)
                .send(updateComConta)
                .expect(400);

            expect(response.body.error).toBe('Conta bancária inválida, não pertence ao usuário ou inativa.');
        });

        it('deve retornar 404 quando investimento não existe para update', async () => {
            Investimento.findById.mockResolvedValue(null);

            const response = await request(app)
                .put(`/investimentos/${mockInvestimentoId}`)
                .send(updateData)
                .expect(404);

            expect(response.body.error).toBe('Investimento não encontrado.');
        });

        it('deve retornar 500 para ValidationError no update', async () => {
            Investimento.findById.mockResolvedValue(mockInvestimentoDoc);
            Investimento.findByIdAndUpdate.mockRejectedValue(
                createValidationError('_valor', 'Valor deve ser positivo')
            );

            const response = await request(app)
                .put(`/investimentos/${mockInvestimentoId}`)
                .send({ ...updateData, _valor: -100 })
                .expect(500);

            expect(response.body.error).toBe('Erro ao atualizar o investimento.');
        });

        it('deve retornar 500 para CastError no update', async () => {
            const invalidId = 'id_invalido_update';
            Investimento.findById.mockRejectedValue(createCastError('_id', invalidId));

            const response = await request(app)
                .put(`/investimentos/${invalidId}`)
                .send(updateData)
                .expect(500);

            expect(response.body.error).toBe('Erro ao atualizar o investimento.');
        });
    });

    describe('DELETE /investimentos/:id (destroy)', () => {
        it('deve deletar investimento com sucesso', async () => {
            Investimento.findById.mockResolvedValue(mockInvestimentoDoc);

            const response = await request(app)
                .delete(`/investimentos/${mockInvestimentoId}`)
                .expect(200);

            expect(response.body.message).toBe('Investimento deletado com sucesso!');
            expect(Investimento.findByIdAndDelete).toHaveBeenCalledWith(mockInvestimentoId);
        });

        it('deve retornar 404 quando investimento não existe para deleção', async () => {
            Investimento.findById.mockResolvedValue(null);

            const response = await request(app)
                .delete(`/investimentos/${mockInvestimentoId}`)
                .expect(404);

            expect(response.body.error).toBe('Investimento não encontrado.');
        });

        it('deve retornar 500 para CastError na deleção', async () => {
            const invalidId = 'id_invalido_delete';
            Investimento.findById.mockRejectedValue(createCastError('_id', invalidId));
            
            const response = await request(app)
                .delete(`/investimentos/${invalidId}`)
                .expect(500);

            expect(response.body.error).toBe('Erro ao deletar o investimento.');
        });

        it('deve retornar 500 para erro genérico na deleção', async () => {
            Investimento.findById.mockRejectedValue(MOCK_DB_ERROR);
            
            const response = await request(app)
                .delete(`/investimentos/${mockInvestimentoId}`)
                .expect(500);

            expect(response.body.error).toBe('Erro ao deletar o investimento.');
        });
    });

    describe('Testes de Integração (originais)', () => {
        it('deve manter consistência entre create e index', async () => {
            await request(app)
                .post('/investimentos')
                .send(investData)
                .expect(201);
            
            const mockInvestimentos = [mockInvestimentoDoc];
            Investimento.find.mockReturnValue({ populate: jest.fn().mockReturnValue({ populate: jest.fn().mockResolvedValue(mockInvestimentos) }) });

            const response = await request(app)
                .get('/investimentos')
                .expect(200);

            expect(response.body).toHaveLength(1);
            expect(response.body[0]).toHaveProperty('_id', mockInvestimentoId);
        });

        it('deve refletir update no show', async () => {
            const novoValor = 2000;
            const updatedDoc = { ...mockInvestimentoDoc.toJSON(), _valor: novoValor };
            
            Investimento.findById.mockResolvedValue(mockInvestimentoDoc); 
            Investimento.findByIdAndUpdate.mockResolvedValue(updatedDoc);
            await request(app)
                .put(`/investimentos/${mockInvestimentoId}`)
                .send({ _valor: novoValor })
                .expect(200);

            Investimento.findById.mockReturnValue({ populate: jest.fn().mockReturnValue({ populate: jest.fn().mockResolvedValue(updatedDoc) }) });
            const response = await request(app)
                .get(`/investimentos/${mockInvestimentoId}`)
                .expect(200);

            expect(response.body._valor).toBe(novoValor);
        });

        it('deve remover investimento do index após delete', async () => {
            Investimento.findById.mockResolvedValue(mockInvestimentoDoc); 
            await request(app)
                .delete(`/investimentos/${mockInvestimentoId}`)
                .expect(200);
            
            Investimento.find.mockReturnValue({ populate: jest.fn().mockReturnValue({ populate: jest.fn().mockResolvedValue([]) }) });
            const response = await request(app)
                .get('/investimentos')
                .expect(200);

            expect(response.body).toEqual([]);
        });
    });

    describe('Validações de Domínio', () => {
        it('deve aceitar diferentes tipos de investimento', async () => {
            const tipos = ['CDB', 'LCI', 'LCA', 'Tesouro Direto', 'Ações', 'FII'];
            
            for (const tipo of tipos) {
                const dataComTipo = { ...investData, _tipoInvestimento: tipo };
                
                await request(app)
                    .post('/investimentos')
                    .send(dataComTipo)
                    .expect(201);
            }
        });

        it('deve aceitar investimento sem rendimento (opcional)', async () => {
            const dataSemRendimento = { ...investData };
            delete dataSemRendimento._rendimento;

            await request(app)
                .post('/investimentos')
                .send(dataSemRendimento)
                .expect(201);
        });

        it('deve aceitar investimento sem data de vencimento (opcional)', async () => {
            const dataSemVencimento = { ...investData };
            delete dataSemVencimento._dataVencimento;

            await request(app)
                .post('/investimentos')
                .send(dataSemVencimento)
                .expect(201);
        });
    });

    describe('Integração com Objetivos', () => {

        describe('CREATE com Objetivo', () => {
            it('deve atualizar o objetivo ao criar um investimento associado', async () => {
                const investDataComObjetivo = { ...investData, _idObjetivo: mockObjetivoId };
                const mockInvestimentoComObjetivo = { ...mockInvestimentoDoc, ...investDataComObjetivo };
                
                Investimento.create.mockResolvedValue(mockInvestimentoComObjetivo);
                Objetivo.findById.mockResolvedValue(mockObjetivoDoc);

                await request(app)
                    .post('/investimentos')
                    .send(investDataComObjetivo)
                    .expect(201);

                expect(Objetivo.findById).toHaveBeenCalledWith(mockObjetivoId);
                expect(mockObjetivoDoc.save).toHaveBeenCalled();
            });

            it('deve retornar 400 se o objetivo informado não pertencer ao usuário', async () => {
                const investDataComObjetivo = { ...investData, _idObjetivo: mockObjetivoId };
                const objetivoOutroUsuario = {
                     ...mockObjetivoDoc, 
                     _idUsuario: { toString: () => mockOutroUsuarioId }
                };
                Objetivo.findById.mockResolvedValue(objetivoOutroUsuario);

                const response = await request(app)
                    .post('/investimentos')
                    .send(investDataComObjetivo)
                    .expect(400);

                expect(response.body.error).toBe('Objetivo inválido ou não pertence ao usuário.');
            });
        });

        describe('UPDATE com Objetivo', () => {
            it('deve recalcular o objetivo ao atualizar o valor de um investimento associado', async () => {
                const investimentoAntigo = { ...mockInvestimentoDoc, _idObjetivo: mockObjetivoId };
                Investimento.findById.mockResolvedValue(investimentoAntigo);

                Investimento.find.mockResolvedValue([investimentoAntigo]); 

                await request(app)
                    .put(`/investimentos/${mockInvestimentoId}`)
                    .send({ _valor: 2000 })
                    .expect(200);

                expect(Objetivo.findById).toHaveBeenCalledWith(mockObjetivoId);
                expect(Investimento.find).toHaveBeenCalledWith({ _idObjetivo: mockObjetivoId, _status: 'Ativo' });
                expect(mockObjetivoDoc.save).toHaveBeenCalled();
            });

            it('deve recalcular o objetivo antigo ao remover a associação (_idObjetivo: null)', async () => {
                const investimentoAntigo = { ...mockInvestimentoDoc, _idObjetivo: mockObjetivoId };
                Investimento.findById.mockResolvedValue(investimentoAntigo);
                Investimento.find.mockResolvedValue([]); 

                await request(app)
                    .put(`/investimentos/${mockInvestimentoId}`)
                    .send({ _idObjetivo: null })
                    .expect(200);

                expect(Objetivo.findById).toHaveBeenCalledWith(mockObjetivoId);
                expect(mockObjetivoDoc.save).toHaveBeenCalled();
            });
        });

        describe('DESTROY com Objetivo', () => {
            it('deve recalcular o objetivo ao deletar um investimento associado', async () => {
                const investimentoAssociado = { ...mockInvestimentoDoc, _idObjetivo: mockObjetivoId };
                Investimento.findById.mockResolvedValue(investimentoAssociado);
                Investimento.find.mockResolvedValue([]); 

                await request(app)
                    .delete(`/investimentos/${mockInvestimentoId}`)
                    .expect(200);
                
                expect(Investimento.findById).toHaveBeenCalledWith(mockInvestimentoId);
                expect(Objetivo.findById).toHaveBeenCalledWith(mockObjetivoId);
                expect(mockObjetivoDoc.save).toHaveBeenCalled();
            });

            it('NÃO deve tentar recalcular objetivo se o investimento não tiver um', async () => {
                const investimentoSemObjetivo = { ...mockInvestimentoDoc, _idObjetivo: undefined };
                Investimento.findById.mockResolvedValue(investimentoSemObjetivo);

                await request(app)
                    .delete(`/investimentos/${mockInvestimentoId}`)
                    .expect(200);

                expect(Objetivo.findById).not.toHaveBeenCalled();
            });
        });
        
        describe('POST /investimentos/:id/resgatar (resgatar)', () => {
            it('deve criar um registro de resgate e atualizar o objetivo associado', async () => {
                const resgateData = { valorResgate: 500, _idContaBancaria: mockContaId };
                const investimentoOriginal = { ...mockInvestimentoDoc, _idObjetivo: mockObjetivoId, _idUsuario: mockUsuarioId };
                const resgateDoc = {
                    ...investimentoOriginal,
                    _id: new mongoose.Types.ObjectId(),
                    _valor: resgateData.valorResgate,
                    _tipoOperacao: 'Resgate'
                };

                Investimento.findById.mockResolvedValue(investimentoOriginal);
                Investimento.create.mockResolvedValue(resgateDoc);
                Objetivo.findById.mockResolvedValue(mockObjetivoDoc);

                await request(app)
                    .post(`/investimentos/${mockInvestimentoId}/resgatar`)
                    .send(resgateData)
                    .expect(201);

                expect(Investimento.create).toHaveBeenCalledWith(expect.objectContaining({
                    _tipoOperacao: 'Resgate',
                    _valor: resgateData.valorResgate,
                    _idObjetivo: mockObjetivoId
                }));

                expect(Objetivo.findById).toHaveBeenCalledWith(mockObjetivoId);
                expect(mockObjetivoDoc.save).toHaveBeenCalled();
            });
        });
    });
});