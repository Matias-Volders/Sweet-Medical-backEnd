const mongoose = require("mongoose");
const { TipoNotificacion } = require("../../models/Notificacion");

const notificacionSchema = new mongoose.Schema({

    destinatario: { 
        type: mongoose.Schema.Types.ObjectId,
        required: true },
    remitente: {
        type: mongoose.Schema.Types.ObjectId,
        required: false,
        default: null,
    },
    mensaje: { type: String, required: true },
    leida: { type: Boolean,  default: false },
    fechaLeida: { type: Date, default: null },
    turnoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Turno",
        default: null,
    },
    tipo: {
        type: String,
        enum: Object.values(TipoNotificacion),
        required: true,
    },
}, {
    timestamps: true,
    versionKey: false,
});

module.exports = mongoose.model("Notificacion", notificacionSchema);