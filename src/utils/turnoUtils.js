const { obtenerDiaDeFecha, normalizarDia } = require("./dateUtils");
const { horaAMinutos } = require("./timeUtils");
const { BadRequestError, ConflictError, UnprocessableEntityError } = require("../errors/AppError");

const validarSlotDisponible = (medicoId, fechaHora, disponibilidades, turnos, excludeTurnoId = null) => {
    if (!medicoId) throw new BadRequestError("El medicoId es obligatorio");
    if (!fechaHora) throw new BadRequestError("La fechaHora es obligatoria");

    const fecha = new Date(fechaHora);
    if (isNaN(fecha.getTime())) throw new BadRequestError("La fechaHora es inválida");
    if (fecha <= new Date()) throw new BadRequestError("No se puede reservar un turno en el pasado");

    const diaTurno  = obtenerDiaDeFecha(fecha);
    const horaTurno = fecha.getHours() * 60 + fecha.getMinutes();

    const disponibilidadValida = disponibilidades.some((disp) =>
        String(disp.medicoId) === String(medicoId) &&
        normalizarDia(disp.diaSemana) === diaTurno &&
        horaTurno >= horaAMinutos(disp.horaDesde) &&
        horaTurno <  horaAMinutos(disp.horaHasta)   // <  en vez de <= para dejar margen
    );

    if (!disponibilidadValida) {
        throw new UnprocessableEntityError("El médico no tiene disponibilidad para ese día y horario");
    }

    const turnoExistente = turnos.some((existente) =>
        String(existente.medicoId) === String(medicoId) &&
        new Date(existente.fechaHora).getTime() === fecha.getTime() &&
        existente.estado !== "CANCELADO" &&
        String(existente._id ?? existente.id) !== String(excludeTurnoId)
    );

    if (turnoExistente) {
        throw new ConflictError("Ya existe un turno reservado para ese médico en ese horario");
    }
};


const calcularCostoConCobertura = (precioBase, porcentajeCubierto) => {
    if (porcentajeCubierto === null || porcentajeCubierto === undefined) {
        return { costoFinal: precioBase, cobertura: "NO_CUBIERTO" };
    }

    const costoFinal = precioBase * (1 - porcentajeCubierto / 100);

    let cobertura;
    if (porcentajeCubierto === 100)      cobertura = "CUBIERTO";
    else if (porcentajeCubierto === 0)   cobertura = "NO_CUBIERTO";
    else                                 cobertura = "PARCIALMENTE_CUBIERTO";

    return { costoFinal: Math.round(costoFinal * 100) / 100, cobertura };
};

module.exports = { validarSlotDisponible, calcularCostoConCobertura };
