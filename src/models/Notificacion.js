const TipoNotificacion = {
    TURNO_RESERVADO: "TURNO_RESERVADO",
    TURNO_CANCELADO: "TURNO_CANCELADO",
    TURNO_REALIZADO: "TURNO_REALIZADO",
    PROPUESTA_CAMBIO: "PROPUESTA_CAMBIO",
    PROPUESTA_ACEPTADA: "PROPUESTA_ACEPTADA",
    PROPUESTA_RECHAZADA: "PROPUESTA_RECHAZADA",
    RECORDATORIO: "RECORDATORIO",
};

class Notificacion {
    constructor({ id, destinatario,remitente, fechaLeida = new Date(), mensaje, leida = false, fechaCreacion = new Date(), turnoId = null,
    } = {}) {
        this.id = id;
        this.destinatario = destinatario;
        this.remitente = remitente;
        this.mensaje = mensaje;
        this.leida = leida;
        this.fechaCreacion = fechaCreacion;
        this.fechaLeida = fechaLeida;
        this.turnoId = turnoId; //?? o va en el mensaje escrito
    }
}

module.exports = { Notificacion, TipoNotificacion };
