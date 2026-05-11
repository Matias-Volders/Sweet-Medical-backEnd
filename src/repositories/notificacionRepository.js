const NotificacionSchema = require("../db/schemas/NotificacionSchema");

const getLeidasByUserId = (id) => NotificacionSchema.find({
    destinatario: id,
    leida: true });

const getNoLeidasByUserId = (id) => NotificacionSchema.find({
    destinatario: id,
    leida: true });

const marcarComoLeida = (notificacion) => 
    NotificacionSchema.findByIdAndUpdate(id, {leida: true,fechaLeida: new Date()},{new: true});

const create = (data) => NotificacionSchema.create(data);
