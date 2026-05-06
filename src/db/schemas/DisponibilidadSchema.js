const mongoose = require("mongoose");

const disponibilidadSchema = new mongoose.Schema({
    medicoId: { type: mongoose.Schema.Types.ObjectId, ref: "Medico", required: true },
    diaSemana: {
        type: String,
        enum: ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"],
        required: true,
    },
    servicioId: { type: mongoose.Schema.Types.ObjectId, ref: "Servicio", required: true },
    horaDesde: { type: String, required: true },  // formato "HH:MM"
    horaHasta: { type: String, required: true },
}, {
    timestamps: true,
    versionKey: false,
});

disponibilidadSchema.index({ medicoId: 1, diaSemana: 1 });

module.exports = mongoose.model("Disponibilidad", disponibilidadSchema);
