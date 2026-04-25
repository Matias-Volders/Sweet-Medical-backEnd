const {obtenerDiaDeFecha, normalizarDia} = require("./dateUtils");
const {horaAMinutos} = require("./timeUtils");
const {BadRequestError,  ConflictError, UnprocessableEntityError} = require("../errors/AppError");

// El excludeId ignora el mismo id (Para patch y put). En caso contrario
// siempre va a decir que ya hay un turno reservado y va a fallar
const validarDisponibilidad = ( medicoId, pacienteId, fechaHora, disponibilidades, turnos, excludeId = null) => {
    if (medicoId === undefined || medicoId === null || medicoId === "") {
        throw new BadRequestError("El medicoId es obligatorio");
    }

    if (pacienteId === undefined || pacienteId === null || pacienteId === "") {
        throw new BadRequestError("El pacienteId es obligatorio");
    }

    if (!fechaHora) {
        throw new BadRequestError("La fechaHora es obligatoria");
    }

    const fecha = new Date(fechaHora);

    if (isNaN(fecha.getTime())) {
        throw new BadRequestError("La fechaHora es inválida");
    }

    if (fecha <= new Date()) {
        throw new BadRequestError("No se puede reservar un turno en el pasado");
    }

    const diaTurno = obtenerDiaDeFecha(fecha);
    const horaTurno = fecha.getHours() * 60 + fecha.getMinutes();

    const disponibilidadValida = disponibilidades.some((disp) => { // chequeo que los datos que tengo puedan caber en una disponibilidad existente
        return (
            String(disp.medicoId) === String(medicoId) &&
            normalizarDia(disp.diaSemana) === diaTurno &&
            horaTurno >= horaAMinutos(disp.horaDesde) &&
            horaTurno <= horaAMinutos(disp.horaHasta)
        );
    });

    if (!disponibilidadValida) {
        throw new UnprocessableEntityError("El médico no tiene disponibilidad para ese día y horario");
    }

    const turnoExistente = turnos.some((existente) => { //chequeo que no alla un turno igual ya creado
        return (
            String(existente.medicoId) === String(medicoId) &&
            new Date(existente.fechaHora).getTime() === fecha.getTime() &&
            existente.id !== excludeId // Para Put y Patch
        );
    });

    if (turnoExistente) {
        throw new ConflictError("Ya existe un turno reservado para ese médico en ese horario");
    }
};

module.exports = { validarDisponibilidad };