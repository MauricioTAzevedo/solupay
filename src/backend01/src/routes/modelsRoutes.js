import express from 'express';
import Categoria from '../models/Categoria.js';
import ContaBancaria from '../models/ContaBancaria.js';
import Despesa from '../models/despesa.js';
import Investimento from '../models/Investimento.js';
import Receita from '../models/Receita.js';
import User from '../models/User.js';

const router = express.Router();

router.get('/schemas/:modelName', (req, res) => {
  const { modelName } = req.params;
  
  const models = {
    categoria: Categoria,
    contabancaria: ContaBancaria,
    despesa: Despesa,
    grupo: Grupo,
    investimento: Investimento,
    rateio: Rateio,
    receita: Receita,
    user: User
  };

  const model = models[modelName.toLowerCase()];
  if (!model) {
    return res.status(404).json({ error: 'Model não encontrado' });
  }

  res.json({
    modelName: model.modelName,
    schema: model.schema.obj,
    collectionName: model.collection.name
  });
});

router.get('/schemas', (req, res) => {
  res.json({
    models: [
      'categoria', 'contabancaria', 'despesa', 'grupo', 
      'investimento', 'rateio', 'receita', 'user'
    ]
  });
});

export default router;