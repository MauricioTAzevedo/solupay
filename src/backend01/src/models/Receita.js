import mongoose from "mongoose";
const { Schema, model } = mongoose;

const ReceitaSchema = new Schema(
  {
    _idUsuario:       { type: Schema.Types.ObjectId, ref: "Usuario",       required: true, index: true },
    _idCategoria:     { type: Schema.Types.ObjectId, ref: "Categoria",     required: true, index: true },
    _idContaBancaria: { type: Schema.Types.ObjectId, ref: "ContaBancaria", required: true, index: true },
    valorReceita:     { type: Number, required: true, min: [0, "valorReceita deve ser >= 0"] },
    dataReceita:      { type: Date,   required: true, default: () => new Date() }
  },
  { timestamps: true, versionKey: false }
);

ReceitaSchema.index({ _idUsuario: 1, dataReceita: -1 });

// ⚠️ Fixa exatamente a coleção existente no banco: "Receita"
const Receitas = model("Receita", ReceitaSchema, "Receita");
export default Receitas;
