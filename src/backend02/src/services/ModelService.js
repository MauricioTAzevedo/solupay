// backend02/src/services/ModelService.js
import mongoose from 'mongoose';

export class ModelService {
  static models = new Map();

  static collectionMappinng = {
    receita: "Receita",
    despesa: "Despesa",
    investimento: "Investimento",
    receitaModel: "Receita",
    despesaModel: "Despesa",
    investimentoModel: "Investimento"
  };

  static async getModel(modelName) {
    if (!modelName) throw new Error("ModelService.getModel: modelName é obrigatório");

    const key = String(modelName).toLowerCase();
    const collectionName = this.collectionMappinng[key] || modelName;

    // Verifica se o model já existe na conexão ativa
    if (mongoose.connection.models[collectionName]) {
      console.log(`🎯 ModelService: reutilizando model '${collectionName}' da conexão ativa`);
      return mongoose.connection.models[collectionName];
    }

    // Se não existir, cria um novo
    const schema = new mongoose.Schema({}, { collection: collectionName, strict: false });

    // USA mongoose.connection.model em vez de mongoose.model
    // Isso garante que usa a conexão ativa (seja teste ou produção)
    const model = mongoose.connection.model(collectionName, schema);

    console.log(`🎯 ModelService: criado/recuperado model '${collectionName}' (collection: ${collectionName})`);
    return model;
  }
}