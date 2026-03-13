import { Schema, model } from "mongoose";

const UserSchema = new Schema({
    criadoEm: { type: Date, default: Date.now }, 
    nome: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    senha: { type: String, required: true }
}, { collection: "Usuario" });

export default model("Usuario", UserSchema);
