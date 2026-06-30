const turnoService = require("../../src/services/turnoService");

jest.mock("../../src/repositories/turnoRepository");
jest.mock("../../src/repositories/disponibilidadRepository");
jest.mock("../../src/utils/validacionesUtils");
jest.mock("../../src/utils/mongoUtils");
jest.mock("../../src/services/servicioService");
jest.mock("../../src/services/obraSocialService");

jest.mock("../../src/services/notificacionServices", () => ({
    notificarTurnoReservado: jest.fn().mockResolvedValue(undefined),
    notificarTurnoCanceladoPaciente: jest.fn().mockResolvedValue(undefined),
    notificarTurnoCanceladoMedico: jest.fn().mockResolvedValue(undefined),
    notificarTurnoAceptado: jest.fn().mockResolvedValue(undefined),
    crearNotificacion: jest.fn().mockResolvedValue(undefined),
}));

jest.mock("../../src/models/Notificacion", () => ({
    TipoNotificacion: {
        PROPUESTA_CAMBIO: "PROPUESTA_CAMBIO",
        PROPUESTA_ACEPTADA: "PROPUESTA_ACEPTADA",
        PROPUESTA_RECHAZADA: "PROPUESTA_RECHAZADA",
    }
}));

const turnoRepo          = require("../../src/repositories/turnoRepository");
const disponibilidadRepo = require("../../src/repositories/disponibilidadRepository");
const validacionesUtils  = require("../../src/utils/validacionesUtils");
const mongoUtils         = require("../../src/utils/mongoUtils");
const servicioService    = require("../../src/services/servicioService");
const obraSocialService = require("../../src/services/obraSocialService");

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fechaFutura = (diasExtra = 7, hora = 10, minutos = 0) => {
    const d = new Date();

    d.setDate(d.getDate() + diasExtra);
    d.setHours(hora, minutos, 0, 0);

    return d;
};

const IDS = {
    turno: "000000000000000000000001",
    medico: "000000000000000000000002",
    paciente: "000000000000000000000003",
    servicio: "000000000000000000000004",
    plan: "000000000000000000000005",
}

const makeTurno = (overrides = {}) => ({
    _id:             IDS.turno,
    medicoId:        IDS.medico,
    pacienteId:      IDS.paciente,
    fechaHora:       fechaFutura(48),
    sede:            "Sede Central",
    servicioId:      IDS.servicio,
    estado:          "RESERVADO",
    propuestaCambio: null,
    ...overrides,
});

beforeEach(() => {
    jest.clearAllMocks();
    // Por defecto estos mocks no hacen nada — resuelven sin error
    validacionesUtils.validarMedicoExiste.mockResolvedValue(undefined);
    validacionesUtils.validarPacienteExiste.mockResolvedValue(undefined);
    // validarObjectId es síncrono — no lanza nada por defecto
    mongoUtils.validarObjectId.mockReturnValue(undefined);
    servicioService.getServicioById.mockResolvedValue({ _id: IDS.servicio, precioBase: 1000, activo: true });
    obraSocialService.getPlanById.mockResolvedValue({ _id: IDS.plan, coberturas: [] });
});

// ─── getTurnoById ─────────────────────────────────────────────────────────────
describe("getTurnoById", () => {
    it("devuelve el turno cuando existe", async () => {
        const turno = makeTurno();
        turnoRepo.getById.mockResolvedValue(turno);

        const result = await turnoService.getTurnoById(IDS.turno);
        expect(result).toEqual(turno);
    });

    it("lanza NotFoundError cuando no existe", async () => {
        turnoRepo.getById.mockResolvedValue(null);

        await expect(turnoService.getTurnoById("inexistente"))
            .rejects.toMatchObject({ statusCode: 404 });
    });
});

// ─── crearTurnoDisponible ─────────────────────────────────────────────────────
describe("crearTurnoDisponible", () => {
    const diasSemana = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];
    const fecha = fechaFutura(7, 10);
    const dia = diasSemana[fecha.getDay()];
    const hora = "09:00";
    const horaFin = "13:00";

    const dataValida = {
        medicoId:   IDS.medico,
        fechaHora:  fecha.toISOString(),
        sede:       "Sede Central",
        servicioId: IDS.servicio,
    };

    beforeEach(() => {
        disponibilidadRepo.getByMedico.mockResolvedValue([
            { medicoId: IDS.medico, diaSemana: dia, horaDesde: hora, horaHasta: horaFin },
        ]);
        turnoRepo.getByMedico.mockResolvedValue([]);
        turnoRepo.create.mockResolvedValue({ ...dataValida, estado: "DISPONIBLE" });
    });

    it("crea el turno si el médico tiene disponibilidad", async () => {
        const result = await turnoService.crearTurnoDisponible(dataValida);
        expect(turnoRepo.create).toHaveBeenCalled();
        expect(result.estado).toBe("DISPONIBLE");
    });

    it("lanza BadRequestError si falta medicoId", async () => {
        await expect(turnoService.crearTurnoDisponible({ ...dataValida, medicoId: "" }))
            .rejects.toMatchObject({ statusCode: 400 });
    });

    it("lanza BadRequestError si falta sede", async () => {
        await expect(turnoService.crearTurnoDisponible({ ...dataValida, sede: "" }))
            .rejects.toMatchObject({ statusCode: 400 });
    });

    it("lanza NotFoundError si el servicio no existe", async () => {
        servicioService.getServicioById.mockRejectedValue({ statusCode: 404, message: "Servicio no encontrado" });
        await expect(turnoService.crearTurnoDisponible(dataValida))
            .rejects.toMatchObject({ statusCode: 404 });
    });

    it("lanza UnprocessableEntityError si el médico no tiene disponibilidad en esa hora", async () => {
        disponibilidadRepo.getByMedico.mockResolvedValue([]);
        await expect(turnoService.crearTurnoDisponible(dataValida))
            .rejects.toMatchObject({ statusCode: 422 });
    });

    it("lanza ConflictError si ya existe un turno en ese slot", async () => {
        turnoRepo.getByMedico.mockResolvedValue([
            { medicoId: IDS.medico, fechaHora: fecha, estado: "RESERVADO", _id: "otro" },
        ]);
        await expect(turnoService.crearTurnoDisponible(dataValida))
            .rejects.toMatchObject({ statusCode: 409 });
    });
});

// ─── reservarTurno ────────────────────────────────────────────────────────────
describe("reservarTurno", () => {
    it("reserva exitosamente un turno disponible", async () => {
        const turno   = makeTurno({ estado: "DISPONIBLE", pacienteId: null });
        const updated = { ...turno, estado: "RESERVADO", pacienteId: IDS.paciente };
        turnoRepo.getById.mockResolvedValue(turno);
        turnoRepo.update.mockResolvedValue(updated);

        const result = await turnoService.reservarTurno(IDS.turno, IDS.paciente);
        expect(result.estado).toBe("RESERVADO");
    });

    it("lanza ConflictError si el turno no está disponible", async () => {
        // validarObjectId no lanza nada, validarPacienteExiste tampoco
        // entonces llega al getById y al chequeo de estado
        turnoRepo.getById.mockResolvedValue(makeTurno({ estado: "RESERVADO" }));

        await expect(turnoService.reservarTurno(IDS.turno, IDS.paciente))
            .rejects.toMatchObject({ statusCode: 409 });
    });

    it("lanza BadRequestError si no se envía pacienteId", async () => {
        await expect(turnoService.reservarTurno(IDS.turno, ""))
            .rejects.toMatchObject({ statusCode: 400 });
    });

    it("lanza NotFoundError si el turno no existe", async () => {
        turnoRepo.getById.mockResolvedValue(null);

        await expect(turnoService.reservarTurno(IDS.turno, IDS.paciente))
            .rejects.toMatchObject({ statusCode: 404 });
    });
});

// ─── cancelarTurnoPaciente ────────────────────────────────────────────────────
describe("cancelarTurnoPaciente", () => {
    it("cancela exitosamente con más de 1 hora de anticipación", async () => {
        const turno = makeTurno({ fechaHora: fechaFutura(3), pacienteId: IDS.paciente });
        turnoRepo.getById.mockResolvedValue(turno);
        turnoRepo.updateEstado.mockResolvedValue({ ...turno, estado: "CANCELADO" });

        const result = await turnoService.cancelarTurnoPaciente(IDS.turno, IDS.paciente, "Motivo válido");
        expect(result.estado).toBe("CANCELADO");
    });


    it("lanza BadRequestError si no se envía motivo", async () => {
        await expect(turnoService.cancelarTurnoPaciente(IDS.turno, IDS.paciente, ""))
            .rejects.toMatchObject({ statusCode: 400 });
    });

    it("lanza UnprocessableEntityError si el turno no pertenece al paciente", async () => {
        turnoRepo.getById.mockResolvedValue(makeTurno({ pacienteId: "otro-paciente" }));

        await expect(turnoService.cancelarTurnoPaciente(IDS.turno, IDS.paciente, "motivo"))
            .rejects.toMatchObject({ statusCode: 422 });
    });
});

// ─── cancelarTurnoMedico ──────────────────────────────────────────────────────
describe("cancelarTurnoMedico", () => {
    it("cancela exitosamente con más de 1 hora de anticipación", async () => {
        const turno = makeTurno({ fechaHora: fechaFutura(3), medicoId: IDS.medico });
        turnoRepo.getById.mockResolvedValue(turno);
        turnoRepo.updateEstado.mockResolvedValue({ ...turno, estado: "CANCELADO" });

        const result = await turnoService.cancelarTurnoMedico(IDS.turno, IDS.medico, "Motivo válido");
        expect(result.estado).toBe("CANCELADO");
    });

    it("lanza UnprocessableEntityError si el turno no pertenece al médico", async () => {
        turnoRepo.getById.mockResolvedValue(makeTurno({ medicoId: "otro-medico" }));

        await expect(turnoService.cancelarTurnoMedico(IDS.turno, IDS.medico, "motivo"))
            .rejects.toMatchObject({ statusCode: 422 });
    });

    it("lanza BadRequestError si no se envía motivo", async () => {
        await expect(turnoService.cancelarTurnoMedico(IDS.turno, IDS.medico, ""))
            .rejects.toMatchObject({ statusCode: 400 });
    });
});

// ─── marcarRealizado ──────────────────────────────────────────────────────────
describe("marcarRealizado", () => {
    it("marca el turno como realizado", async () => {
        const turno = makeTurno({ estado: "RESERVADO", medicoId: IDS.medico });
        turnoRepo.getById.mockResolvedValue(turno);
        turnoRepo.updateEstado.mockResolvedValue({ ...turno, estado: "REALIZADO" });

        const result = await turnoService.marcarRealizado(IDS.turno, IDS.medico);
        expect(result.estado).toBe("REALIZADO");
    });

    it("lanza UnprocessableEntityError si el turno está cancelado", async () => {
        turnoRepo.getById.mockResolvedValue(makeTurno({ estado: "CANCELADO", medicoId: IDS.medico }));

        await expect(turnoService.marcarRealizado(IDS.turno, IDS.medico))
            .rejects.toMatchObject({ statusCode: 422 });
    });

    it("lanza UnprocessableEntityError si el turno no pertenece al médico", async () => {
        turnoRepo.getById.mockResolvedValue(makeTurno({ medicoId: "otro-medico" }));

        await expect(turnoService.marcarRealizado(IDS.turno, IDS.medico))
            .rejects.toMatchObject({ statusCode: 422 });
    });
});

// ─── proponerCambioFecha ──────────────────────────────────────────────────────
describe("proponerCambioFecha", () => {
    const diasSemana = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];
    const nuevaFecha = fechaFutura(8, 11);
    const dia = diasSemana[nuevaFecha.getDay()];
    const hora = "09:00";
    const horaFin = "13:00";

    it("lanza ConflictError si ya hay propuesta pendiente", async () => {
        turnoRepo.getById.mockResolvedValue(makeTurno({
            propuestaCambio: { estado: "PENDIENTE" },
        }));

        await expect(turnoService.proponerCambioFecha(IDS.turno, nuevaFecha.toISOString(), "MEDICO", IDS.medico))
            .rejects.toMatchObject({ statusCode: 409 });
    });
});

// ─── getHistorialPaciente ────────────────────────────────────────────────────
describe("getHistorialPaciente", () => {
    it("consulta el historial general de un paciente", async () => {
        const turnos = [makeTurno({ _id: IDS.turno })];

        validacionesUtils.validarPacienteExiste.mockResolvedValue({
            _id: IDS.paciente,
            planId: null,
        });
        turnoRepo.getByPaciente.mockResolvedValue(turnos);

        const result = await turnoService.getHistorialPaciente(IDS.paciente);

        expect(validacionesUtils.validarPacienteExiste).toHaveBeenCalledWith(IDS.paciente);
        expect(turnoRepo.getByPaciente).toHaveBeenCalledWith(IDS.paciente);
        expect(result).toEqual(turnos);
    });

    it("consulta el historial de un paciente filtrado por un médico", async () => {
        const turnos = [makeTurno({ _id: IDS.turno, medicoId: IDS.medico })];

        validacionesUtils.validarPacienteExiste.mockResolvedValue({
            _id: IDS.paciente,
            planId: null,
        });
        validacionesUtils.validarMedicoExiste.mockResolvedValue({
            _id: validacionesUtils.validarPacienteExiste,
        });
        turnoRepo.getByPacienteAndMedico.mockResolvedValue(turnos);

        const result = await turnoService.getHistorialPaciente(IDS.paciente, IDS.medico);

        expect(validacionesUtils.validarPacienteExiste).toHaveBeenCalledWith(IDS.paciente);
        expect(validacionesUtils.validarMedicoExiste).toHaveBeenCalledWith(IDS.medico);
        expect(turnoRepo.getByPacienteAndMedico).toHaveBeenCalledWith(IDS.paciente, IDS.medico);
        expect(result).toEqual(turnos);
    });
});

// ─── buscarTurnos ─────────────────────────────────────────────────────────────
describe("buscarTurnos", () => {
    it("busca turnos disponibles con filtros, paginación, orden y cálculo de cobertura", async () => {
        const turnoDisponible = {
            _id: IDS.turno,
            medicoId: { _id: IDS.medico, nombre: "Dra. López" },
            servicioId: {
                _id: IDS.servicio,
                nombre: "Cardiología",
                tipo: "ESPECIALIDAD",
                precioBase: 10000,
            },
            fechaHora: fechaFutura(5),
            sede: "Sede Centro",
            toObject() {
                return {
                    _id: this._id,
                    medicoId: this.medicoId,
                    servicioId: this.servicioId,
                    fechaHora: this.fechaHora,
                    sede: this.sede,
                };
            },
        };

        validacionesUtils.validarPacienteExiste.mockResolvedValue({
            _id: IDS.paciente,
            planId: IDS.plan,
        });

        obraSocialService.getPlanById.mockResolvedValue({
            _id: IDS.plan,
            coberturas: [
                { servicioId: IDS.servicio, porcentajeCubierto: 80 },
            ],
        });

        turnoRepo.buscar.mockResolvedValue({
            resultados: [turnoDisponible],
            total: 1,
            page: 1,
            totalPages: 1,
            limit: 10,
        });

        const result = await turnoService.buscarTurnos({
            pacienteId: IDS.paciente,
            filtros: {
                medicoId: IDS.medico,
                nombreServicio: "cardio",
                sede: "centro",
                fechaDesde: "2026-06-01",
                fechaHasta: "2026-06-30",
            },
            paginacion: { page: 1, limit: 10 },
            orden: { campo: "fechaHora", direccion: "asc" },
        });

        expect(turnoRepo.buscar).toHaveBeenCalledWith({
            filtros: expect.objectContaining({
                medicoId: IDS.medico,
                nombreServicio: "cardio",
                sede: "centro",
                fechaDesde: "2026-06-01",
                fechaHasta: "2026-06-30",
                estado: "DISPONIBLE",
            }),
            paginacion: { page: 1, limit: 10 },
            orden: { campo: "fechaHora", direccion: "asc" },
        });

        expect(result.resultados[0]).toMatchObject({
            _id: IDS.turno,
            costo: 2000,
            cobertura: "PARCIALMENTE_CUBIERTO",
        });
    });

    it("lanza BadRequestError si no se envía pacienteId", async () => {
        await expect(turnoService.buscarTurnos({ filtros: {} }))
            .rejects.toMatchObject({ statusCode: 400 });
    });
});
