import mongoose from "mongoose";
import { model } from "mongoose";
import encrypt from "mongoose-encryption";
import dotenv from "dotenv";

dotenv.config();

const ContaSchema = new mongoose.Schema({
    _idUsuario: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
    tipoConta: { type: Number, required: true },
    banco: { type: String, required: true },
    saldo: { type: mongoose.Schema.Types.Decimal128, default: 0.0 },
    status: { type: String, enum: ["ativa", "inativa", "bloqueada"], default: "ativa" }
}, { collection: "ContaBancaria", timestamps: true });

const encKey = process.env.ENC_KEY;
const sigKey = process.env.SIG_KEY;

if (process.env.NODE_ENV !== 'test') {
    ContaSchema.plugin(encrypt, {
        encryptionKey: encKey,
        signingKey: sigKey,
        encryptedFields: ["saldo"]
    });
}

export default model("ContaBancaria", ContaSchema);