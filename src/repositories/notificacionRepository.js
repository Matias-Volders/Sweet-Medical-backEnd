const NotificacionSchema = require("../db/schemas/NotificacionSchema");

const getLeidasByUserId = (id) => NotificacionSchema.find({
    destinatario: id,
    leida: true });

const getNoLeidasByUserId = (id) => NotificacionSchema.find({
    destinatario: id,
    leida: false });

const marcarComoLeida = (id) => NotificacionSchema.findByIdAndUpdate(
        id,
        {
            leida: true,
            fechaLeida: new Date()
        },
        { new: true }
    );

const create = (data) => NotificacionSchema.create(data);

const getById = (id) => NotificacionSchema.findById(id);

const existeRecordatorio = (turnoId, destinatario) =>
    NotificacionSchema.findOne({
        turnoId,
        destinatario,
        tipo: "RECORDATORIO",
    });

module.exports = {
    create,
    getLeidasByUserId,
    getNoLeidasByUserId,
    marcarComoLeida,
    getById,
    existeRecordatorio,
};