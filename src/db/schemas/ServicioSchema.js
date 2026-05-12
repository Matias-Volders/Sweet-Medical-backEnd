const mongoose = require("mongoose");

const servicioSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    tipo: { type: String, enum: ["ESPECIALIDAD", "PRACTICA"], required: true },
    duracionMinutos: { type: Number, default: 30, min: 5 },
    precioBase: { type: Number, default: 0, min: 0 },
    activo: { type: Boolean, default: true },
}, {
    timestamps: true,
    versionKey: false,
});

module.exports = mongoose.model("Servicio", servicioSchema);
