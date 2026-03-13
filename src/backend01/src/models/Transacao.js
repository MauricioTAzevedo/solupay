import mongoose from 'mongoose';

const TransacaoSchema = new mongoose.Schema({
  
    _idUsuario: { type: mongoose.Schema.Types.ObjectId,required: [true, "O ID do usuário é obrigatório."],},
    _idContaBancaria: {type: mongoose.Schema.Types.ObjectId,required: [true, "O ID da conta bancária é obrigatório."],},
    _valorTransacao: { type: Number,required: [true, "O valor da transação é obrigatório."], min: [0.01, "O valor deve ser positivo."], },
    _tipo: { type: String,required: [true, "O tipo de transação é obrigatório."],enum: ['RECEITA', 'DESPESA', 'TRANSFERENCIA'],},
    _dataTransacao: {type: Date,required: [true, "A data da transação é obrigatória."],default: Date.now, },
    _categoria: { type: mongoose.Schema.Types.ObjectId, ref: 'Categoria',default: null,},
    _bancoOrigem: { type: mongoose.Schema.Types.Mixed },  
     _bancoDestino:{ type: mongoose.Schema.Types.Mixed },
     _idContaBancaria: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ContaBancaria",
    // obrigatório só quando NÃO for transferência
    required: function () { return String(this._tipo).toUpperCase() !== "TRANSFERENCIA"; }
  },
},  {
    collection: "Transacao",   
    timestamps: true,
  }
);


export default mongoose.model("Transacao", TransacaoSchema, "Transacao");