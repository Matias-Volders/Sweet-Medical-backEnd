const mongoose = require("mongoose");

const medicoSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    matricula: { type: String, required: true, unique: true },
    usuario: { type: String, required: true, unique: true },
    usuarioId: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", default: null },
    sedes: [{ type: String }],
    servicios: [{ type: mongoose.Schema.Types.ObjectId, ref: "Servicio" }],
}, {
    timestamps: true,
    versionKey: false,
    toJSON: { virtuals: true },
});

module.exports = mongoose.model("Medico", medicoSchema);
