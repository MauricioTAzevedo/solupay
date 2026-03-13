import mongoose from "mongoose"
const { Schema, model } = mongoose

const objetivoSchema = new Schema({
    _idUsuario: {
        type: Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    tituloObj: {
        type: String,
        required: true
    },
    criadoEm: {
        type: Date,
        default: Date.now

    },
    valorAtual: {
        
        type: Number, // será q vamos manter decimal128?
        default: 0
    },
    valorAlvo: {
        type: Number,
        required: true
    },
    dataTerminoObj: {
        type: Date,
        default: null
    },
    objAlcancado: {
        type: Boolean,
        default: false
    }

}, { collection: "Objetivos" })

export default model("Objetivos", objetivoSchema)