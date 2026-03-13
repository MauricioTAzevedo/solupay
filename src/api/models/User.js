import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  nome:  { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  senha: { type: String, required: true },
  criadoEm: { type: Date, default: Date.now },
}, { collection: "Usuario" });

export default mongoose.model("Usuario", userSchema);
