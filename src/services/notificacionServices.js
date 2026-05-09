const repo = require("../repositories/notificacionRepository");
const { BadRequestError, NotFoundError, ConflictError } = require("../errors/AppError");
const { validarUsuarioExiste, validarNotificacionExiste } = require("../utils/validacionesUtils");

const getLeidasByUserId = async (userId) => {
    await validarUsuarioExiste(userId);

    return repo.getLeidasByUserId(userId);
};

const getNoLeidasByUserId = async (userId) => {
    await validarUsuarioExiste(userId);

    return repo.getNoLeidasByUserId(userId);
};

const marcarComoLeida = async (notificationId) => {
    await validarNotificacionExiste(notificationId);
    
    return repo.marcarComoLeida(notificationId);
};

const crearNotificacion = async ({
    destinatario,
    remitente,
    mensaje,
    tipo,
    turnoId = null, 
    }) => { return repo.create({
        destinatario,
        remitente,
        mensaje,
        tipo,
        turnoId,
        leida: false,
        fechaCreacion: new Date(),
    });
};

const notificarTurnoReservado = async ({
    medico,
    paciente,
    servicio,
    turno,
    }) => { return crearNotificacion({
        destinatario: medico.id,
        remitente: paciente.id,
        mensaje: `${paciente.nombre} reservó un turno de ${servicio.nombre}.`,
        tipo: TipoNotificacion.TURNO_RESERVADO,
        turnoId: turno.id,
    });
};

const notificarTurnoCancelado = async ({
    destinatario,
    remitente,
    nombreRemitente,
    fechaHora,
    turno,
    motivo = null,
    }) => {
        const mensaje = motivo
            ? `${nombreRemitente} canceló el turno del ${fechaHora}. Motivo: ${motivo}.`
            : `${nombreRemitente} canceló el turno del ${fechaHora}.`;

        return crearNotificacion({
            destinatario,
            remitente,
            mensaje,
            tipo: TipoNotificacion.TURNO_CANCELADO,
            turnoId: turno.id,
        });
};