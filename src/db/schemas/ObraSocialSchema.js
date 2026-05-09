const mongoose = require("mongoose");

const planSchema = new mongoose.Schema({
    nombre: { type: String, required: true, trim: true },
    obraSocialId: { type: mongoose.Schema.Types.ObjectId, ref: "ObraSocial", required: true },
    coberturas: {
        type: [{
            servicioId:         { type: mongoose.Schema.Types.ObjectId, ref: "Servicio", required: true },
            porcentajeCubierto: { type: Number, required: true, min: 0, max: 100 },
        }],
        default: [],
        _id: false,
    },
}, {
    timestamps: true,
    versionKey: false,
});

const obraSocialSchema = new mongoose.Schema({
    nombre: { type: String, required: true, trim: true, unique: true },
}, {
    timestamps: true,
    versionKey: false,
});

const PlanModel       = mongoose.model("Plan",       planSchema);
const ObraSocialModel = mongoose.model("ObraSocial", obraSocialSchema);

module.exports = { ObraSocialModel, PlanModel };