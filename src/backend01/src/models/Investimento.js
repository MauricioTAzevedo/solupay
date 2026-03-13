import mongoose from 'mongoose';
const { Schema } = mongoose;

const InvestimentoSchema = new Schema({
    _idUsuario: {
        type: Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    _idContaBancaria: {
        type: Schema.Types.ObjectId,
        ref: 'ContaBancaria',
        required: [true, 'A conta bancária é obrigatória para o investimento']
    },
    _idObjetivo: {
        type: Schema.Types.ObjectId,
        ref: 'Objetivos',
        required: false
    },
    _tipoInvestimento: {
        type: String,
        required: [true, 'O tipo de investimento é obrigatório']
    },
    _valor: {
        type: Schema.Types.Decimal128,
        required: [true, 'O valor do investimento é obrigatório'],
        get: (v) => parseFloat(v.toString()) 
    },
    _dataInicio: {
        type: Date,
        default: Date.now
    },
    _dataVencimento: {
        type: Date
    },
    _rendimento: {
        type: Schema.Types.Decimal128,
        required: false,
        get: (v) => v ? parseFloat(v.toString()) : null 
    },
    _status: {
        type: String,
        enum: ['Ativo', 'Encerrado'],
        default: 'Ativo'
    },
    _tipoOperacao: {
        type: String,
        enum: ['Aplicacao', 'Resgate'],
        default: 'Aplicacao'
    }
}, {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true } 
});

InvestimentoSchema.pre('save', function(next) {
    if (this._valor && typeof this._valor === 'number') {
        this._valor = mongoose.Types.Decimal128.fromString(this._valor.toString());
    }
    if (this._rendimento && typeof this._rendimento === 'number') {
        this._rendimento = mongoose.Types.Decimal128.fromString(this._rendimento.toString());
    }
    next();
});

InvestimentoSchema.pre('findOneAndUpdate', function(next) {
    const update = this.getUpdate();
    
    if (update._valor && typeof update._valor === 'number') {
        update._valor = mongoose.Types.Decimal128.fromString(update._valor.toString());
    }
    if (update._rendimento && typeof update._rendimento === 'number') {
        update._rendimento = mongoose.Types.Decimal128.fromString(update._rendimento.toString());
    }
    
    this.setUpdate(update);
    next();
});

InvestimentoSchema.pre('save', function(next) {
    if (this._valor && typeof this._valor === 'number') {
        this._valor = mongoose.Types.Decimal128.fromString(this._valor.toString());
    }
    if (this._rendimento && typeof this._rendimento === 'number') {
        this._rendimento = mongoose.Types.Decimal128.fromString(this._rendimento.toString());
    }
    next();
});

InvestimentoSchema.pre('findOneAndUpdate', function(next) {
    const update = this.getUpdate();
    
    if (update._valor && typeof update._valor === 'number') {
        update._valor = mongoose.Types.Decimal128.fromString(update._valor.toString());
    }
    if (update._rendimento && typeof update._rendimento === 'number') {
        update._rendimento = mongoose.Types.Decimal128.fromString(update._rendimento.toString());
    }
    
    this.setUpdate(update);
    next();
});

export default mongoose.model('Investimento', InvestimentoSchema, 'Investimento');