const mongoose = require("mongoose");

const pacienteSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true,
        trim: true,
    },
    dni: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    usuario: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    usuarioId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Usuario",
        default: null,
    },
    obraSocialId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "ObraSocial",
        default: null,
    },
    planId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Plan",
        default: null,
    },
}, {
    timestamps: true,
    versionKey: false,
});

pacienteSchema.index({ dni: 1 });
pacienteSchema.index({ usuario: 1 });
pacienteSchema.index({ usuarioId: 1 });

module.exports = mongoose.model("Paciente", pacienteSchema);
