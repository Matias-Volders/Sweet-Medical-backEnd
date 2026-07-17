const turnoRepo          = require("../repositories/turnoRepository");
const disponibilidadRepo = require("../repositories/disponibilidadRepository");
const obraSocialService  = require("../services/obraSocialService");
const { validarSlotDisponible, calcularCostoConCobertura } = require("../utils/turnoUtils");
const { BadRequestError, NotFoundError, UnprocessableEntityError, ConflictError } = require("../errors/AppError");
const {validarPacienteExiste, validarMedicoExiste,} = require("../utils/validacionesUtils");
const { validarObjectId } = require("../utils/mongoUtils");
const serviceServicio = require("../services/servicioService");
const { notificarTurnoReservado, notificarTurnoCanceladoPaciente, notificarTurnoCanceladoMedico, notificarTurnoAceptado } = require("./notificacionServices");
const { obtenerRangoManiana } = require("../utils/dateUtils");
const notificacionService = require("../services/notificacionServices");
const Notificacion = require("../models/Notificacion");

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

const getHistorialPaciente = async (pacienteId, medicoId = null) => {
    const paciente = await validarPacienteExiste(pacienteId);

    if (medicoId) {
        await validarMedicoExiste(medicoId);
    }

    const turnos = medicoId
        ? await turnoRepo.getByPacienteAndMedico(pacienteId, medicoId)
        : await turnoRepo.getByPaciente(pacienteId);

    if (!paciente.planId) return turnos;

    const plan = await obraSocialService.getPlanById(paciente.planId);

    return turnos.map((turno) => {
        const turnoObj = turno.toObject ? turno.toObject() : { ...turno };
        const { medicoId, servicioId, ...resto } = turnoObj;

        const coberturaPlan = plan?.coberturas.find(
            (c) => String(c.servicioId) === String(servicioId?._id ?? servicioId)
        );
        const porcentaje = coberturaPlan?.porcentajeCubierto ?? null;
        const precioBase = servicioId?.precioBase ?? turnoObj.costo ?? 0;
        const { costoFinal, cobertura } = calcularCostoConCobertura(precioBase, porcentaje);

        return {
            ...resto,
            profesional: medicoId,
            servicio:    servicioId,
            costoFinal,
            cobertura,
        };
    });
};

// ─── búsqueda ─────────────────────────────────────────────────────────────────
const buscarTurnos = async ({ filtros = {}, paginacion = {}, orden = {}, pacienteId } = {}) => {
    if (!pacienteId) {
        throw new BadRequestError("El pacienteId es obligatorio para buscar turnos");
    }

    const paciente = await validarPacienteExiste(pacienteId);

    filtros.estado = "DISPONIBLE";

    if (!filtros.fechaDesde && !filtros.fechaHoraDesde) {
        filtros.fechaHoraDesde = new Date();
    }

    const { resultados, ...paginacionMeta } = await turnoRepo.buscar({
        filtros,
        paginacion,
        orden,
    });

    let plan = null;

    if (paciente.planId) {
        plan = await obraSocialService.getPlanById(paciente.planId);
    }

    const resultadosFormateados = resultados.map((turno) => {
        const turnoObj = turno.toObject ? turno.toObject() : { ...turno };
        const precioBase = turnoObj.servicioId?.precioBase ?? turnoObj.costo ?? 0;

        if (!plan) {
            return {
                _id: turnoObj._id,
                profesional: turnoObj.medicoId,
                servicio: turnoObj.servicioId,
                fechaHora: turnoObj.fechaHora,
                sede: turnoObj.sede,
                costo: precioBase,
                cobertura: "NO_CUBIERTO",
            };
        }

        const coberturaPlan = plan.coberturas.find(
            (c) => String(c.servicioId) === String(turnoObj.servicioId?._id ?? turnoObj.servicioId)
        );

        const porcentaje = coberturaPlan?.porcentajeCubierto ?? null;

        const { costoFinal, cobertura } = calcularCostoConCobertura(
            precioBase,
            porcentaje
        );

        return {
            _id: turnoObj._id,
            profesional: turnoObj.medicoId,
            servicio: turnoObj.servicioId,
            fechaHora: turnoObj.fechaHora,
            sede: turnoObj.sede,
            costo: costoFinal,
            cobertura,
        };
    });

    return {
        ...paginacionMeta,
        resultados: resultadosFormateados,
    };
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
    const servicio = await serviceServicio.getServicioById(servicioId);

    return turnoRepo.create({ medicoId, fechaHora, sede, servicioId, estado: "DISPONIBLE", costo: servicio.precioBase });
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
    // Un turno DISPONIBLE no tiene paciente: no tiene sentido "cancelarlo", usar DELETE /turnos/:id
    if (!["RESERVADO", "CONFIRMADO"].includes(turno.estado))
        throw new UnprocessableEntityError(
            "Solo se pueden cancelar turnos en estado RESERVADO o CONFIRMADO. Para eliminar un turno disponible usar DELETE /turnos/:id"
        );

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

const obtenerUsuarioIdDesdePerfil = (perfil) => {
    return perfil?.usuarioId?._id || perfil?.usuarioId || perfil?._id;
};

const proponerCambioFecha = async (turnoId, nuevaFechaHora, propuestoPor, actorId) => {
    if (!nuevaFechaHora) {
        throw new BadRequestError("La nueva fechaHora es obligatoria");
    }

    if (!["MEDICO", "PACIENTE"].includes(propuestoPor)) {
        throw new BadRequestError("propuestoPor debe ser MEDICO o PACIENTE");
    }

    if (!actorId) {
        throw new BadRequestError("El actorId es obligatorio");
    }

    const turno = await turnoRepo.getById(turnoId);

    if (!turno) {
        throw new NotFoundError("Turno no encontrado");
    }

    if (!["RESERVADO", "CONFIRMADO"].includes(turno.estado)) {
        throw new UnprocessableEntityError(
            "No se puede proponer cambio en el estado actual del turno"
        );
    }

    if (turno.propuestaCambio?.estado === "PENDIENTE") {
        throw new ConflictError("Ya existe una propuesta de cambio pendiente");
    }

    const paciente = await validarPacienteExiste(turno.pacienteId);
    const medico = await validarMedicoExiste(turno.medicoId);

    if (
        propuestoPor === "MEDICO" &&
        String(turno.medicoId) !== String(actorId)
    ) {
        throw new UnprocessableEntityError(
            "El turno no pertenece a este médico"
        );
    }

    if (
        propuestoPor === "PACIENTE" &&
        String(turno.pacienteId) !== String(actorId)
    ) {
        throw new UnprocessableEntityError(
            "El turno no pertenece a este paciente"
        );
    }

    const disponibilidades = await disponibilidadRepo.getByMedico(turno.medicoId);
    const turnosExistentes = await turnoRepo.getByMedico(turno.medicoId);

    validarSlotDisponible(
        turno.medicoId,
        nuevaFechaHora,
        disponibilidades,
        turnosExistentes,
        turnoId
    );

    const turnoActualizado = await turnoRepo.setPropuestaCambio(turnoId, {
        nuevaFechaHora: new Date(nuevaFechaHora),
        propuestoPor,
        estado: "PENDIENTE",
        creadaEn: new Date(),
    });

    const destinatario =
        propuestoPor === "MEDICO"
            ? obtenerUsuarioIdDesdePerfil(paciente)
            : obtenerUsuarioIdDesdePerfil(medico);

    const remitente =
        propuestoPor === "MEDICO"
            ? obtenerUsuarioIdDesdePerfil(medico)
            : obtenerUsuarioIdDesdePerfil(paciente);

    const actorTexto =
        propuestoPor === "MEDICO"
            ? "El médico"
            : "El paciente";

    await notificacionService.crearNotificacion({
        destinatario,
        remitente,
        turnoId,
        tipo: Notificacion.TipoNotificacion.PROPUESTA_CAMBIO,
        mensaje: `${actorTexto} propuso cambiar el turno al ${new Date(
            nuevaFechaHora
        ).toLocaleString("es-AR", {
            timeZone: "America/Argentina/Buenos_Aires",
        })}.`,
    });

    return turnoActualizado;
};

const responderPropuestaCambio = async (turnoId, aceptar, actorId) => {
    if (typeof aceptar !== "boolean") {
        throw new BadRequestError("El campo aceptar debe ser booleano");
    }

    if (!actorId) {
        throw new BadRequestError("El actorId es obligatorio");
    }

    const turno = await turnoRepo.getById(turnoId);

    if (!turno) {
        throw new NotFoundError("Turno no encontrado");
    }

    if (!turno.propuestaCambio || turno.propuestaCambio.estado !== "PENDIENTE") {
        throw new UnprocessableEntityError(
            "No hay propuesta de cambio pendiente"
        );
    }

    const paciente = await validarPacienteExiste(turno.pacienteId);
    const medico = await validarMedicoExiste(turno.medicoId);

    const propuestaFueDelMedico =
        turno.propuestaCambio.propuestoPor === "MEDICO";

    if (propuestaFueDelMedico) {
        if (String(turno.pacienteId) !== String(actorId)) {
            throw new UnprocessableEntityError(
                "Solo el paciente puede responder esta propuesta"
            );
        }
    } else {
        if (String(turno.medicoId) !== String(actorId)) {
            throw new UnprocessableEntityError(
                "Solo el médico puede responder esta propuesta"
            );
        }
    }

    if (aceptar) {
        await turnoRepo.update(turnoId, {
            fechaHora: turno.propuestaCambio.nuevaFechaHora,
            "propuestaCambio.estado": "ACEPTADA",
        });
    } else {
        await turnoRepo.update(turnoId, {
            "propuestaCambio.estado": "RECHAZADA",
        });
    }

    const turnoActualizado = await turnoRepo.getById(turnoId);

    const tipo = aceptar
        ? Notificacion.TipoNotificacion.PROPUESTA_ACEPTADA
        : Notificacion.TipoNotificacion.PROPUESTA_RECHAZADA;

    const textoRespuesta = aceptar ? "aceptó" : "rechazó";

    const destinatario = propuestaFueDelMedico
        ? obtenerUsuarioIdDesdePerfil(medico)
        : obtenerUsuarioIdDesdePerfil(paciente);

    const remitente = propuestaFueDelMedico
        ? obtenerUsuarioIdDesdePerfil(paciente)
        : obtenerUsuarioIdDesdePerfil(medico);

    const actorTexto = propuestaFueDelMedico
        ? "El paciente"
        : "El médico";

    await notificacionService.crearNotificacion({
        destinatario,
        remitente,
        turnoId,
        tipo,
        mensaje: `${actorTexto} ${textoRespuesta} el cambio de fecha propuesto.`,
    });

    return turnoActualizado;
};

const cambiarTurno = async (turnoId, pacienteId, nuevoTurnoId, motivo) => {
    if (!motivo) throw new BadRequestError("El motivo es obligatorio");
    if (!nuevoTurnoId) throw new BadRequestError("El nuevoTurnoId es obligatorio");

    const turnoActual = await turnoRepo.getById(turnoId);
    if (!turnoActual) throw new NotFoundError("Turno no encontrado");
    if (String(turnoActual.pacienteId) !== String(pacienteId))
        throw new UnprocessableEntityError("El turno no pertenece a este paciente");
    if (!["RESERVADO", "CONFIRMADO"].includes(turnoActual.estado))
        throw new UnprocessableEntityError("El turno no puede cambiarse en su estado actual");

    _verificarAnticipoMinimo(turnoActual.fechaHora);

    const nuevoTurno = await turnoRepo.getById(nuevoTurnoId);
    if (!nuevoTurno) throw new NotFoundError("El nuevo turno no fue encontrado");
    if (nuevoTurno.estado !== "DISPONIBLE")
        throw new ConflictError("El nuevo turno no está disponible");
    if (String(nuevoTurno.medicoId) !== String(turnoActual.medicoId))
        throw new UnprocessableEntityError("El nuevo turno debe ser del mismo médico");

    await turnoRepo.updateEstado(turnoId, "CANCELADO", motivo, "PACIENTE");
    await turnoRepo.update(nuevoTurnoId, {
        pacienteId,
        estado: "RESERVADO",
        costo: turnoActual.costo,
        $push: { historialEstados: { estado: "RESERVADO", fecha: new Date() } },
    });

    return turnoRepo.getById(nuevoTurnoId);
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
    marcarRealizado, proponerCambioFecha, responderPropuestaCambio, cambiarTurno,
    getTurnosReservadosManianaByMedico, getTurnosReservadosManianaByPaciente,
};
