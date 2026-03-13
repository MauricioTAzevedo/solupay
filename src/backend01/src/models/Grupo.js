import mongoose from 'mongoose';
const { Schema } = mongoose;

const GrupoSchema = new Schema({
    _nomeGrupo: {
        type: String,
        required: [true, 'O nome do grupo é obrigatório'],
        trim: true
    },
    _membros: {
        type: [{
            type: Schema.Types.ObjectId,
            ref: 'Usuario' 
        }],
        validate: {
            validator: function(v) {
                return v.length >= 2;
            },
            message: 'O grupo deve ter pelo menos dois membros.'
        },
        required: [true, 'Os membros do grupo são obrigatórios']
    },
    _dataCriacao: {
        type: Date,
        default: Date.now
    },
    _descricao: {
        type: String,
        trim: true
    },
    _permissoes: {
        admin: {
            type: Schema.Types.ObjectId,
            ref: 'Usuario', 
            required: [true, 'O administrador do grupo é obrigatório']
        },
        visualizacao: {
            type: Boolean,
            default: true
        },
        edicao: {
            type: Boolean,
            default: false
        }
    },
    valorRateio: { type: mongoose.Schema.Types.Decimal128, default: 0.0 },
    
    diaPagamento: {
        type: Number,
        default: 10,
        min: 1,
        max: 31
    },
    dataVencimento: {
        type: Date
    },

}, {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true }
});

export default mongoose.models.Grupo || mongoose.model('Grupo', GrupoSchema, 'Grupo');