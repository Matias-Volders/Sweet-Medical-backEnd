const turnoRepo          = require("../repositories/turnoRepository");
const disponibilidadRepo = require("../repositories/disponibilidadRepository");
const obraSocialService  = require("../services/obraSocialService");
const { validarSlotDisponible, calcularCostoConCobertura } = require("../utils/turnoUtils");
const { BadRequestError, NotFoundError, UnprocessableEntityError, ConflictError } = require("../errors/AppError");
const {validarPacienteExiste, validarMedicoExiste,} = require("../utils/validacionesUtils");
const { validarObjectId } = require("../utils/mongoUtils");
const serviceServicio = require("../services/servicioService");
const { notificarTurnoReservado, notificarTurnoCanceladoPaciente, notificarTurnoCanceladoMedico } = require("./notificacionServices");

// ─── helpers ─────────────────────────────────────────────────────────────────

const _verificarAnticipoMinimo = (fechaHora) => {
    const ahora = new Date();
    const fecha = new Date(fechaHora);
    if (isNaN(fecha.getTime())) throw new BadRequestError("La fecha del turno es inválida");
    const diff = (fecha - ahora) / (1000 * 60 * 60);
    if (diff < 1) throw new UnprocessableEntityError("Se requiere al menos 1 hora de anticipación");
};

// ─── queries ─────────────────────────────────────────────────────────────────

const getTurnos = () => turnoRepo.getAll();

const getTurnoById = async (id) => {
    const turno = await turnoRepo.getById(id);
    if (!turno) throw new NotFoundError("Turno no encontrado");
    return turno;
};

const getTurnosByMedico = (medicoId) => turnoRepo.getByMedico(medicoId);

const getHistorialPaciente = (pacienteId) => turnoRepo.getByPaciente(pacienteId);

// ─── búsqueda ─────────────────────────────────────────────────────────────────

const buscarTurnos = async ({ filtros = {}, paginacion = {}, orden = {}, pacienteId } = {}) => {
    filtros.estado = "DISPONIBLE";
    const { resultados, ...paginacionMeta } = await turnoRepo.buscar({ filtros, paginacion, orden });

    // Sin pacienteId: devuelve turnos con precioBase como costo, sin cobertura
    if (!pacienteId) {
        const resultadosSinPaciente = resultados.map((turno) => {
            const turnoObj   = turno.toObject ? turno.toObject() : { ...turno };
            const precioBase = turnoObj.servicioId?.precioBase ?? 0;
            return { ...turnoObj, costoFinal: precioBase, cobertura: "NO_CUBIERTO" };
        });
        return { ...paginacionMeta, resultados: resultadosSinPaciente };
    }

    // Buscar plan del paciente para calcular cobertura
    const paciente = await validarPacienteExiste(pacienteId);
    let plan = null;
    if (paciente.planId) {
        plan = await obraSocialService.getPlanById(paciente.planId);
    }

    // Enriquecer cada turno con info de cobertura
    const resultadosConCobertura = resultados.map((turno) => {
        const turnoObj = turno.toObject ? turno.toObject() : { ...turno };
        const precioBase = turnoObj.servicioId?.precioBase ?? 0;

        if (!plan) {
            const { costoFinal, cobertura } = calcularCostoConCobertura(precioBase, null);
            return { ...turnoObj, costoFinal, cobertura };
        }

        const coberturaPlan = plan.coberturas.find(
            (c) => String(c.servicioId) === String(turnoObj.servicioId?._id ?? turnoObj.servicioId)
        );
        const porcentaje = coberturaPlan?.porcentajeCubierto ?? null;
        const { costoFinal, cobertura } = calcularCostoConCobertura(precioBase, porcentaje);
        return { ...turnoObj, costoFinal, cobertura };
    });

    return { ...paginacionMeta, resultados: resultadosConCobertura };
};

// ─── crear turno disponible ───────────────────────────────────────────────────

const crearTurnoDisponible = async (data) => {
    const { medicoId, fechaHora, sede, servicioId } = data;

    if (!medicoId)   throw new BadRequestError("El medicoId es obligatorio");
    if (!fechaHora) throw new BadRequestError("La fechaHora es obligatoria");
    if (!sede)       throw new BadRequestError("La sede es obligatoria");
    if (!servicioId) throw new BadRequestError("El servicioId es obligatorio");

    await validarMedicoExiste(medicoId);

    const disponibilidades = await disponibilidadRepo.getByMedico(medicoId);
    const turnosExistentes = await turnoRepo.getByMedico(medicoId);

    validarSlotDisponible(medicoId, fechaHora, disponibilidades, turnosExistentes);
    // Está bien usar esto aca? Es para validar si el servicio existe
    await serviceServicio.getServicioById(servicioId);

    return turnoRepo.create({ medicoId, fechaHora, sede, servicioId, estado: "DISPONIBLE" });
};

// ─── reservar ────────────────────────────────────────────────────────────────

const reservarTurno = async (turnoId, pacienteId) => {
    if (!pacienteId) throw new BadRequestError("El pacienteId es obligatorio");

    validarObjectId(turnoId, "El turnoId");

    await validarPacienteExiste(pacienteId);

    const turno = await turnoRepo.getById(turnoId);

    if (!turno) {
        throw new NotFoundError("Turno no encontrado");
    }

    if (turno.estado !== "DISPONIBLE") {
        throw new ConflictError("El turno no está disponible");
    }

    const turnoActualizado = await turnoRepo.update(turnoId, {
        pacienteId,
        estado: "RESERVADO",
        $push: { historialEstados: { estado: "RESERVADO", fecha: new Date() } },
    });

    try { // para que no rompa reservar turno si falla la notificacion
        await notificarTurnoReservado(turnoActualizado);
    } catch (e) {
        console.error("Error creando notificación", e);
    }

    return turnoActualizado;
};

// ─── cancelar ────────────────────────────────────────────────────────────────

const cancelarTurnoPaciente = async (turnoId, pacienteId, motivo) => {
    if (!motivo) throw new BadRequestError("El motivo de cancelación es obligatorio");

    const turno = await turnoRepo.getById(turnoId);
    if (!turno) throw new NotFoundError("Turno no encontrado");
    if (String(turno.pacienteId) !== String(pacienteId))
        throw new UnprocessableEntityError("El turno no pertenece a este paciente");
    if (!["RESERVADO", "CONFIRMADO"].includes(turno.estado))
        throw new UnprocessableEntityError("El turno no puede cancelarse en su estado actual");

    _verificarAnticipoMinimo(turno.fechaHora);

    const turnoActualizado = await turnoRepo.updateEstado(turnoId, "CANCELADO", motivo, "PACIENTE");

    try {
        await notificarTurnoCanceladoPaciente({ turno: turnoActualizado, motivo});
    } catch (e) {
        console.error("Error creando notificación", e);
    }

    return turnoActualizado;
};

const cancelarTurnoMedico = async (turnoId, medicoId, motivo) => {
    if (!motivo) throw new BadRequestError("El motivo de cancelación es obligatorio");

    const turno = await turnoRepo.getById(turnoId);
    if (!turno) throw new NotFoundError("Turno no encontrado");
    if (String(turno.medicoId) !== String(medicoId))
        throw new UnprocessableEntityError("El turno no pertenece a este médico");
    if (!["DISPONIBLE", "RESERVADO", "CONFIRMADO"].includes(turno.estado))
        throw new UnprocessableEntityError("El turno no puede cancelarse en su estado actual");

    _verificarAnticipoMinimo(turno.fechaHora);

    const turnoActualizado = await turnoRepo.updateEstado(turnoId, "CANCELADO", motivo, "MEDICO");
    try {
        await notificarTurnoCanceladoMedico({turno: turnoActualizado, motivo});
    } catch (e) {
        console.error("Error creando notificación", e);
    }

    return turnoActualizado;
};

// ─── marcar realizado ─────────────────────────────────────────────────────────

const marcarRealizado = async (turnoId, medicoId) => {
    const turno = await turnoRepo.getById(turnoId);
    if (!turno) throw new NotFoundError("Turno no encontrado");
    if (String(turno.medicoId) !== String(medicoId))
        throw new UnprocessableEntityError("El turno no pertenece a este médico");
    if (!["RESERVADO", "CONFIRMADO"].includes(turno.estado))
        throw new UnprocessableEntityError("Solo se pueden marcar como realizados turnos reservados o confirmados");

    return turnoRepo.updateEstado(turnoId, "REALIZADO");
};

// ─── propuesta de cambio ──────────────────────────────────────────────────────

const proponerCambioFecha = async (turnoId, nuevaFechaHora, propuestoPor) => {
    if (!nuevaFechaHora) throw new BadRequestError("La nueva fechaHora es obligatoria");

    const turno = await turnoRepo.getById(turnoId);
    if (!turno) throw new NotFoundError("Turno no encontrado");
    if (!["RESERVADO", "CONFIRMADO"].includes(turno.estado))
        throw new UnprocessableEntityError("No se puede proponer cambio en el estado actual del turno");
    if (turno.propuestaCambio?.estado === "PENDIENTE")
        throw new ConflictError("Ya existe una propuesta de cambio pendiente");

    const disponibilidades = await disponibilidadRepo.getByMedico(turno.medicoId);
    const turnosExistentes = await turnoRepo.getByMedico(turno.medicoId);
    validarSlotDisponible(turno.medicoId, nuevaFechaHora, disponibilidades, turnosExistentes, turnoId);

    return turnoRepo.setPropuestaCambio(turnoId, {
        nuevaFechaHora: new Date(nuevaFechaHora),
        propuestoPor,
        estado: "PENDIENTE",
        creadaEn: new Date(),
    });
};

const responderPropuestaCambio = async (turnoId, aceptar) => {
    const turno = await turnoRepo.getById(turnoId);
    if (!turno) throw new NotFoundError("Turno no encontrado");
    if (!turno.propuestaCambio || turno.propuestaCambio.estado !== "PENDIENTE")
        throw new UnprocessableEntityError("No hay propuesta de cambio pendiente");

    if (aceptar) {
        await turnoRepo.update(turnoId, {
            fechaHora: turno.propuestaCambio.nuevaFechaHora,
            "propuestaCambio.estado": "ACEPTADA",
        });
    } else {
        await turnoRepo.update(turnoId, { "propuestaCambio.estado": "RECHAZADA" });
    }

    return turnoRepo.getById(turnoId);
};

// ─── Auxiliares para notificaciones Recordatorio  ────────────────
const _getTurnosReservadosEntreFechas = async (filtro, desde, hasta) => {
    return turnoRepo.buscar({
      filtros: {
        ...filtro,
        estado: "RESERVADO",
        fechaHoraDesde: desde,
        fechaHoraHasta: hasta,
      }  
    });
}

const getTurnosReservadosManianaByPaciente = async (pacienteId) => {
    const { desde, hasta } = obtenerRangoManiana();

    return _getTurnosReservadosEntreFechas(
        { pacienteId },
        desde,
        hasta
    );
};

const getTurnosReservadosManianaByMedico = async (medicoId) => {
    const { desde, hasta } = obtenerRangoManiana();

    return _getTurnosReservadosEntreFechas(
        { medicoId },
        desde,
        hasta
    );
};

module.exports = {
    getTurnos, getTurnoById, getTurnosByMedico, getHistorialPaciente,
    buscarTurnos, crearTurnoDisponible, reservarTurno,
    cancelarTurnoPaciente, cancelarTurnoMedico,
    marcarRealizado, proponerCambioFecha, responderPropuestaCambio,
    getTurnosReservadosManianaByMedico, getTurnosReservadosManianaByPaciente,
};