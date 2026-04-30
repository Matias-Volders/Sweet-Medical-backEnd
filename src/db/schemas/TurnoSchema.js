const mongoose = require("mongoose");

const propuestaCambioSchema = new mongoose.Schema({
    nuevaFechaHora: { type: Date, required: true },
    propuestoPor: { type: String, enum: ["MEDICO", "PACIENTE"], required: true },
    estado: { type: String, enum: ["PENDIENTE", "ACEPTADA", "RECHAZADA"], default: "PENDIENTE" },
    creadaEn: { type: Date, default: Date.now },
}, { _id: false });

const historialEstadoSchema = new mongoose.Schema({
    estado: { type: String, required: true },
    fecha: { type: Date, default: Date.now },
    motivo: { type: String },
}, { _id: false });

const turnoSchema = new mongoose.Schema({
    medicoId: { type: mongoose.Schema.Types.ObjectId, ref: "Medico", required: true },
    pacienteId: { type: mongoose.Schema.Types.ObjectId, ref: "Paciente", default: null },
    fechaHora: { type: Date, required: true },
    sede: { type: String, required: true },
    servicioId: { type: mongoose.Schema.Types.ObjectId, ref: "Servicio", required: true },
    estado: {
        type: String,
        enum: ["DISPONIBLE", "RESERVADO", "CONFIRMADO", "CANCELADO", "REALIZADO"],
        default: "DISPONIBLE",
    },
    historialEstados: [historialEstadoSchema],
    costo: { type: Number, default: 0 },
    motivoCancelacion: { type: String, default: null },
    canceladoPor: { type: String, enum: ["MEDICO", "PACIENTE", null], default: null },
    propuestaCambio: { type: propuestaCambioSchema, default: null },
}, {
    timestamps: true,
    versionKey: false,
});

// Índices para búsqueda eficiente
turnoSchema.index({ medicoId: 1, fechaHora: 1 });
turnoSchema.index({ pacienteId: 1, estado: 1 });
turnoSchema.index({ sede: 1, fechaHora: 1 });
turnoSchema.index({ servicioId: 1, fechaHora: 1 });
turnoSchema.index({ estado: 1, fechaHora: 1 });

module.exports = mongoose.model("Turno", turnoSchema);
