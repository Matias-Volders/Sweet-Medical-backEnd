const repo = require("../repositories/notificacionRepository");
const { validarUsuarioExiste, validarNotificacionExiste } = require("../utils/validacionesUtils");
const medicoRepo = require("../repositories/medicoRepository");
const pacienteRepo = require("../repositories/pacienteRepository");
const servicioRepo = require("../repositories/servicioRepository");
const { TipoNotificacion } = require("../models/Notificacion");
const { formatearFechaHora } = require("../utils/dateUtils");
const turnoRepo = require("../repositories/turnoRepository");
const { obtenerRangoManiana } = require("../utils/dateUtils");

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
                                     remitente = null,
                                     mensaje,
                                     tipo,
                                     turnoId = null,
                                 }) => {
    return repo.create({
        destinatario,
        remitente,
        mensaje,
        tipo,
        turnoId,
        leida: false,
        fechaCreacion: new Date(),
    });
};

const _getUsuarioIdPaciente = async (pacienteId) => {
    const paciente = await pacienteRepo.getById(pacienteId);
    return paciente?.usuarioId?._id || paciente?.usuarioId || pacienteId;
};

const _getUsuarioIdMedico = async (medicoId) => {
    const medico = await medicoRepo.getById(medicoId);
    return medico?.usuarioId?._id || medico?.usuarioId || medicoId;
};

const notificarTurnoReservado = async (turno) => {
    const paciente = await pacienteRepo.getById(turno.pacienteId);
    const servicio = await servicioRepo.getById(turno.servicioId);

    return crearNotificacion({
        destinatario: await _getUsuarioIdMedico(turno.medicoId),
        remitente: await _getUsuarioIdPaciente(turno.pacienteId),
        mensaje: `${paciente.nombre} reservó un turno de ${servicio.nombre}. para el día ${formatearFechaHora(turno.fechaHora)}`,
        tipo: TipoNotificacion.TURNO_RESERVADO,
        turnoId: turno._id,
    });
};

const notificarTurnoCanceladoMedico = async ({ turno, motivo = null }) => {
    const medico = await medicoRepo.getById(turno.medicoId);

    return crearNotificacion({
        destinatario: await _getUsuarioIdPaciente(turno.pacienteId),
        remitente: await _getUsuarioIdMedico(turno.medicoId),
        mensaje: `${medico.nombre} canceló el turno del ${formatearFechaHora(turno.fechaHora)}. Motivo: ${motivo}.`,
        tipo: TipoNotificacion.TURNO_CANCELADO,
        turnoId: turno._id,
    });
};

const notificarTurnoCanceladoPaciente = async ({ turno, motivo = null }) => {
    const paciente = await pacienteRepo.getById(turno.pacienteId);

    return crearNotificacion({
        destinatario: await _getUsuarioIdMedico(turno.medicoId),
        remitente: await _getUsuarioIdPaciente(turno.pacienteId),
        mensaje: `${paciente.nombre} canceló el turno del ${formatearFechaHora(turno.fechaHora)}. Motivo: ${motivo}.`,
        tipo: TipoNotificacion.TURNO_CANCELADO,
        turnoId: turno._id,
    });
};

const notificarTurnoAceptado = async (turno) => {
    const medico = await medicoRepo.getById(turno.medicoId);

    return crearNotificacion({
        destinatario: await _getUsuarioIdPaciente(turno.pacienteId),
        remitente: await _getUsuarioIdMedico(turno.medicoId),
        mensaje: `${medico.nombre} aceptó el turno del ${formatearFechaHora(turno.fechaHora)}.`,
        tipo: TipoNotificacion.TURNO_ACEPTADO,
        turnoId: turno._id,
    });
};

const notificarRecordatorioTurno = async (turno, destinatarioId) => {
    return crearNotificacion({
        destinatario: destinatarioId,
        turnoId: turno._id,
        tipo: TipoNotificacion.RECORDATORIO,
        mensaje: `Recordatorio: tiene un turno el ${formatearFechaHora(turno.fechaHora)}`,
    });
};

// Dado un usuario, genera recordatorios por cada turno reservado que tenga mañana.
const generarRecordatoriosManiana = async (usuarioId) => {
    const usuario = await validarUsuarioExiste(usuarioId);

    const { desde, hasta } = obtenerRangoManiana();

    const filtros = {
        estado: "RESERVADO",
        fechaHoraDesde: desde,
        fechaHoraHasta: hasta,
    };

    if (usuario.rol === "MEDICO") {
        filtros.medicoId = usuario.perfilId;
    } else {
        filtros.pacienteId = usuario.perfilId;
    }

    const { resultados } = await turnoRepo.buscar({ filtros });

    for (const turno of resultados) {
        const yaExiste = await repo.existeRecordatorio(turno._id, usuarioId);
        if (!yaExiste) {
            await notificarRecordatorioTurno(turno, usuarioId);
        }
    }

    return resultados;
};

module.exports = {
    crearNotificacion,
    notificarTurnoReservado,
    notificarTurnoCanceladoPaciente,
    notificarTurnoCanceladoMedico,
    notificarTurnoAceptado,
    getLeidasByUserId,
    getNoLeidasByUserId,
    marcarComoLeida,
    generarRecordatoriosManiana,
};
