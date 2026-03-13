import mongoose from 'mongoose';
import Grupo from '../models/Grupo.js';
import User from '../models/User.js'; 

const GrupoController = {
  async create(req, res) {
    try {
      let { _nomeGrupo, _membros, _descricao, _permissoes, valorRateio } = req.body;

      if (!_nomeGrupo || !_membros || !_permissoes || !_permissoes.admin) {
        return res.status(400).json({ error: 'Nome, membros e admin são obrigatórios.' });
      }

      const membroIds = new Set();
      const emailsNaoEncontrados = [];

      for (const membroInput of _membros) {
        if (mongoose.Types.ObjectId.isValid(membroInput)) {
          membroIds.add(membroInput);
        } else if (typeof membroInput === 'string' && membroInput.includes('@')) {
          try {
            const usuario = await User.findOne({ email: membroInput.toLowerCase() });
            if (usuario && usuario._id) {
              membroIds.add(usuario._id.toString());
            } else {
              emailsNaoEncontrados.push(membroInput);
            }
          } catch (dbError) {
             console.error(`Erro ao buscar usuário por email ${membroInput}:`, dbError);
             emailsNaoEncontrados.push(membroInput);
          }
        }
      }

      if (_permissoes.admin) {
         membroIds.add(_permissoes.admin);
      }

      if (emailsNaoEncontrados.length > 0) {
        return res.status(400).json({
          error: `Os seguintes emails não foram encontrados ou são inválidos: ${emailsNaoEncontrados.join(', ')}`,
        });
      }

       if (membroIds.size === 0) {
           return res.status(400).json({ error: 'Nenhum membro válido encontrado ou adicionado.' });
       }

      const novoGrupo = new Grupo({
        _nomeGrupo,
        _membros: Array.from(membroIds),
        _descricao,
        _permissoes,
        valorRateio: valorRateio || 0 
      });

      await novoGrupo.save();

      const grupoPopulado = await Grupo.findById(novoGrupo._id)
        .populate('_membros', 'nome email')
        .populate('_permissoes.admin', 'nome email');

      return res.status(201).json(grupoPopulado);

    } catch (error) {
      console.error('Erro ao criar grupo:', error);
      if (error.name === 'ValidationError') {
         return res.status(400).json({ error: error.message });
      }
      return res.status(500).json({ error: 'Erro interno ao tentar criar o grupo.' });
    }
  },

  async index(req, res) {
    try {
      const { userId } = req.query;
      if (!userId) {
        return res.status(400).json({ error: "userId é obrigatório para listar grupos." });
      }

      const grupos = await Grupo.find({ _membros: userId })
        .populate('_membros', 'nome email')
        .populate('_permissoes.admin', 'nome email');

      return res.status(200).json(grupos);
    } catch (error) {
      console.error('Erro ao listar grupos:', error);
      return res.status(500).json({ error: 'Erro ao tentar listar os grupos.' });
    }
  },

  async show(req, res) {
    try {
      const { id } = req.params;
      const grupo = await Grupo.findById(id)
        .populate('_membros', 'nome email')
        .populate('_permissoes.admin', 'nome email');

      if (!grupo) {
        return res.status(404).json({ error: 'Grupo não encontrado.' });
      }

      return res.status(200).json(grupo);
    } catch (error) {
      console.error('Erro ao buscar grupo:', error);
      return res.status(500).json({ error: 'Erro ao buscar o grupo.' });
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const body = req.body;

      const grupoAtualizado = await Grupo.findByIdAndUpdate(id, body, {
        new: true,
        runValidators: true,
      })
        .populate('_membros', 'nome email')
        .populate('_permissoes.admin', 'nome email');

      if (!grupoAtualizado) {
        return res.status(404).json({ error: 'Grupo não encontrado para atualizar.' });
      }

      return res.status(200).json(grupoAtualizado);
    } catch (error) {
      console.error('Erro ao atualizar grupo:', error);
      return res.status(500).json({ error: 'Erro ao atualizar o grupo.' });
    }
  },

  async destroy(req, res) {
    try {
      const { id } = req.params;
      const grupo = await Grupo.findByIdAndDelete(id);

      if (!grupo) {
        return res.status(404).json({ error: 'Grupo não encontrado para deletar.' });
      }

      return res.status(200).json({ message: 'Grupo deletado com sucesso!' });
    } catch (error) {
      console.error('Erro ao deletar grupo:', error);
      return res.status(500).json({ error: 'Erro ao deletar o grupo.' });
    }
  },
};

export default GrupoController;