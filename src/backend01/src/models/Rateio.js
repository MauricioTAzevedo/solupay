import mongoose from "mongoose";
const { Schema, model, models } = mongoose;

const ContaSchema = new Schema({
  _idUsuario: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
  _idDespesaComp: { type: mongoose.Schema.Types.ObjectId, ref: "DespesaComp", required: true },

  statusRateio: { 
    type: String, 
    enum: ["pendente", "aprovado", "rejeitado"], 
    default: "pendente", 
    required: true 
  },

  valordespesa: { type: Number, required: true },

  dataPagRateio: { type: Date, required: true, default: Date.now },
  dataVenRateio: { type: Date, required: true, default: Date.now }

}, { 
  collection: "Rateio", 
  timestamps: true 
});

export default models.Rateio || model("Rateio", ContaSchema);
