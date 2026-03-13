import mongoose from "mongoose";

const CategoriaSchema = new mongoose.Schema(
  {
    nomeCategoria: {
      type: String,
      required: [true, "Nome da Categoria é obrigatório."],
      trim: true,
      maxLength: [50, "Nome não pode ter mais que 50 caracteres"],
    },

    tipoCategoria: {
      type: String,
      required: [true, "Tipo de Categoria é obrigatório."],
    },

    usuarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    collection: "Categoria",
    timestamps: true,
  }
);

export default mongoose.model("Categoria", CategoriaSchema);