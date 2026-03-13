import mongoose from "mongoose";
const { Schema, model } = mongoose;

const DespesaSchema = new Schema({
  _idUsuario: { type: Schema.Types.ObjectId, ref: "Usuario", required: true },
  _idCategoria: { type: Schema.Types.ObjectId, ref: "Categoria", required: true },
  _idContaBancaria: { type: Schema.Types.ObjectId, ref: "ContaBancaria", required: true }, 
  _idDespesa: { type: Schema.Types.ObjectId, ref: "Despesa", required: false },
  status: { type: String, enum: ["pendente"], default: "pendente", required: true },
  valordespesa: { type: Number, required: true },
  datadespesa: { type: Date, required: true, default: Date.now },
  dataVendespesa: { type: Date, required: false, default: Date.now },
  saldo: { type: mongoose.Schema.Types.Number, default: 0.0 }
}, {
  collection: "Despesa",
  timestamps: true
});

export default model("Despesa", DespesaSchema);