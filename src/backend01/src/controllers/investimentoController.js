import Investimento from '../models/Investimento.js';
import ContaBancaria from '../models/ContaBancaria.js';
import Objetivo from '../models/Objetivo.js'; 

class ObjetivoService {
    static async atualizarObjetivoFromInvestimento(investimento, operacao) {
        if (!investimento._idObjetivo) return;

        const objetivo = await Objetivo.findById(investimento._idObjetivo);
        if (!objetivo) return;

        const valor = parseFloat(investimento._valor);

        switch (operacao) {
            case 'CRIAR':
                if (investimento._tipoOperacao === 'Aplicacao') {
                    objetivo.valorAtual += valor;
                } else if (investimento._tipoOperacao === 'Resgate') {
                    objetivo.valorAtual = Math.max(0, objetivo.valorAtual - valor);
                }
                break;

            case 'ATUALIZAR':
                await ObjetivoService.recalcularObjetivo(investimento._idObjetivo);
                return;

            case 'DELETAR':
                if (investimento._tipoOperacao === 'Aplicacao') {
                    objetivo.valorAtual = Math.max(0, objetivo.valorAtual - valor);
                } else if (investimento._tipoOperacao === 'Resgate') {
                    objetivo.valorAtual += valor;
                }
                break;
        }

        objetivo.objAlcancado = objetivo.valorAtual >= objetivo.valorAlvo;
        await objetivo.save();
    }

    static async recalcularObjetivo(objetivoId) {
        const objetivo = await Objetivo.findById(objetivoId); 
        if (!objetivo) return;

        const investimentos = await Investimento.find({ 
            _idObjetivo: objetivoId,
            _status: 'Ativo'
        });

        let saldo = 0;
        for (const investimento of investimentos) {
            const valor = parseFloat(investimento._valor);
            if (investimento._tipoOperacao === 'Aplicacao') {
                saldo += valor;
            } else if (investimento._tipoOperacao === 'Resgate') {
                saldo -= valor;
            }
        }

        objetivo.valorAtual = Math.max(0, saldo);
        objetivo.objAlcancado = objetivo.valorAtual >= objetivo.valorAlvo;
        await objetivo.save();
    }
}

const InvestimentoController = {
    async create(req, res) {
        try {
            const { _idUsuario, _idContaBancaria, _idObjetivo, _tipoInvestimento, _valor, _dataVencimento, _rendimento, _tipoOperacao } = req.body;

            if (!_idUsuario || !_tipoInvestimento || !_valor || !_idContaBancaria) {
                return res.status(400).json({ error: 'Dados insuficientes para criar o investimento.' });
            }

            const conta = await ContaBancaria.findById(_idContaBancaria);
            if (!conta || conta._idUsuario.toString() !== _idUsuario.toString() || conta.status !== 'ativa') {
                return res.status(400).json({ error: 'Conta bancária inválida, não pertence ao usuário ou inativa.' });
            }
            
            if (_idObjetivo) {
                const objetivo = await Objetivo.findById(_idObjetivo);
                if (!objetivo || objetivo._idUsuario.toString() !== _idUsuario.toString()) {
                    return res.status(400).json({ error: 'Objetivo inválido ou não pertence ao usuário.' });
                }
            }

            const novoInvestimento = await Investimento.create({
                _idUsuario,
                _idContaBancaria,
                _idObjetivo, 
                _tipoInvestimento,
                _valor,
                _dataVencimento,
                _rendimento,
                _tipoOperacao: _tipoOperacao || 'Aplicacao' 
            });

            if (_idObjetivo) {
                await ObjetivoService.atualizarObjetivoFromInvestimento(novoInvestimento, 'CRIAR');
            }

            return res.status(201).json(novoInvestimento);

        } catch (error) {
            console.error("Erro ao criar investimento:", error);
            return res.status(500).json({ error: 'Ocorreu um erro no servidor ao tentar criar o investimento.' });
        }
    },

    async index(req, res) {
        try {
            const { _idUsuario } = req.query;

            const filtro = {};
            if (_idUsuario) {
              filtro._idUsuario = _idUsuario;
            }
            
            const investimentos = await Investimento.find(filtro)
                .populate('_idObjetivo', 'tituloObj valorAlvo valorAtual')
                .populate('_idContaBancaria'); 
                return res.status(200).json(investimentos);

        } catch (error) {
            console.error("Erro ao listar investimentos:", error);
            return res.status(500).json({ error: 'Ocorreu um erro no servidor ao tentar listar os investimentos.' });
        }
    },

    async show(req, res) {
        try {
            const { id } = req.params; 
            const investimento = await Investimento.findById(id)
                .populate('_idObjetivo')
                .populate('_idContaBancaria');

            if (!investimento) {
                return res.status(404).json({ error: 'Investimento não encontrado.' });
            }

            return res.status(200).json(investimento);
        } catch (error) {
            console.error("Erro ao buscar investimento:", error);
            return res.status(500).json({ error: 'Erro ao buscar o investimento.' });
        }
    },

    async update(req, res) {
        try {
            const { id } = req.params;
            const body = req.body;

            const investimentoAntigo = await Investimento.findById(id);
            if (!investimentoAntigo) {
                return res.status(404).json({ error: 'Investimento não encontrado.' });
            }

            if (body._idContaBancaria) {
                const conta = await ContaBancaria.findById(body._idContaBancaria);
                const idUsuario = body._idUsuario || investimentoAntigo._idUsuario;
                if (!conta || conta._idUsuario.toString() !== idUsuario.toString() || conta.status !== 'ativa') {
                    return res.status(400).json({ error: 'Conta bancária inválida, não pertence ao usuário ou inativa.' });
                }
            }

            if (body._idObjetivo && body._idObjetivo !== investimentoAntigo._idObjetivo?.toString()) {
                const objetivo = await Objetivo.findById(body._idObjetivo);
                const idUsuario = body._idUsuario || investimentoAntigo._idUsuario;
                if (!objetivo || objetivo._idUsuario.toString() !== idUsuario.toString()) {
                    return res.status(400).json({ error: 'Objetivo inválido ou não pertence ao usuário.' });
                }
            }

            const investimentoAtualizado = await Investimento.findByIdAndUpdate(
                id, 
                body, 
                { new: true, runValidators: true }
            );

            if (!investimentoAtualizado) {
                return res.status(404).json({ error: 'Investimento não encontrado para atualizar.' });
            }

            const objetivoId = body._idObjetivo || investimentoAntigo._idObjetivo;
            if (objetivoId) {
                await ObjetivoService.recalcularObjetivo(objetivoId);
            }

            if (body._idObjetivo === null && investimentoAntigo._idObjetivo) {
                await ObjetivoService.recalcularObjetivo(investimentoAntigo._idObjetivo);
            }

            return res.status(200).json(investimentoAtualizado);
        } catch (error) {
            console.error("Erro ao atualizar investimento:", error);
            return res.status(500).json({ error: 'Erro ao atualizar o investimento.' });
        }
    },

    async destroy(req, res) {
        try {
            const { id } = req.params;
            const investimento = await Investimento.findById(id);

            if (!investimento) {
                return res.status(404).json({ error: 'Investimento não encontrado.' });
            }

            const objetivoId = investimento._idObjetivo;

            await Investimento.findByIdAndDelete(id);

            if (objetivoId) {
                await ObjetivoService.recalcularObjetivo(objetivoId);
            }

            return res.status(200).json({ message: 'Investimento deletado com sucesso!' });
        } catch (error) {
            console.error("Erro ao deletar investimento:", error);
            return res.status(500).json({ error: 'Erro ao deletar o investimento.' });
        }
    },

    async resgatar(req, res) {
        try {
            const { id } = req.params;
            const { valorResgate, _idContaBancaria } = req.body;

            const investimentoOriginal = await Investimento.findById(id);
            if (!investimentoOriginal) {
                return res.status(404).json({ error: 'Investimento não encontrado.' });
            }

            const resgate = await Investimento.create({
                _idUsuario: investimentoOriginal._idUsuario,
                _idContaBancaria,
                _idObjetivo: investimentoOriginal._idObjetivo,
                _tipoInvestimento: `Resgate - ${investimentoOriginal._tipoInvestimento}`,
                _valor: valorResgate,
                _tipoOperacao: 'Resgate',
                _status: 'Encerrado'
            });

            if (investimentoOriginal._idObjetivo) {
                await ObjetivoService.atualizarObjetivoFromInvestimento(resgate, 'CRIAR');
            }

            return res.status(201).json(resgate);
        } catch (error) {
            console.error("Erro ao resgatar investimento:", error);
            return res.status(500).json({ error: 'Erro ao resgatar o investimento.' });
        }
    }
};

export default InvestimentoController;