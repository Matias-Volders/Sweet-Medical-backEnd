const turnoService = require("../../src/services/turnoService");

jest.mock("../../src/repositories/turnoRepository");
jest.mock("../../src/repositories/disponibilidadRepository");
jest.mock("../../src/utils/validacionesUtils");
jest.mock("../../src/utils/mongoUtils");
jest.mock("../../src/services/servicioService");

const turnoRepo          = require("../../src/repositories/turnoRepository");
const disponibilidadRepo = require("../../src/repositories/disponibilidadRepository");
const validacionesUtils  = require("../../src/utils/validacionesUtils");
const mongoUtils         = require("../../src/utils/mongoUtils");
const servicioService    = require("../../src/services/servicioService");

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fechaFutura = (horasExtra = 24) => {
    const d = new Date();
    d.setHours(d.getHours() + horasExtra);
    return d;
};
jest.mock("../../src/services/notificacionServices", () => ({
    notificarTurnoReservado: jest.fn(),
    notificarTurnoCanceladoPaciente: jest.fn(),
    notificarTurnoCanceladoMedico: jest.fn(),
}));

const makeTurno = (overrides = {}) => ({
    _id:             "turno-1",
    medicoId:        "medico-1",
    pacienteId:      "paciente-1",
    fechaHora:       fechaFutura(48),
    sede:            "Sede Central",
    servicioId:      "servicio-1",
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
    servicioService.getServicioById.mockResolvedValue({ _id: "servicio-1", precioBase: 1000, activo: true });
});

// ─── getTurnoById ─────────────────────────────────────────────────────────────
describe("getTurnoById", () => {
    it("devuelve el turno cuando existe", async () => {
        const turno = makeTurno();
        turnoRepo.getById.mockResolvedValue(turno);

        const result = await turnoService.getTurnoById("turno-1");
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
    const fecha      = fechaFutura(48);
    const dia        = diasSemana[fecha.getDay()];
    const hora       = `${String(fecha.getHours()).padStart(2, "0")}:00`;
    const horaFin = `${String((fecha.getHours() + 2) % 24).padStart(2, "0")}:00`;

    const dataValida = {
        medicoId:   "medico-1",
        fechaHora:  fecha.toISOString(),
        sede:       "Sede Central",
        servicioId: "servicio-1",
    };

    beforeEach(() => {
        disponibilidadRepo.getByMedico.mockResolvedValue([
            { medicoId: "medico-1", diaSemana: dia, horaDesde: hora, horaHasta: horaFin },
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
            { medicoId: "medico-1", fechaHora: fecha, estado: "RESERVADO", _id: "otro" },
        ]);
        await expect(turnoService.crearTurnoDisponible(dataValida))
            .rejects.toMatchObject({ statusCode: 409 });
    });
});

// ─── reservarTurno ────────────────────────────────────────────────────────────
describe("reservarTurno", () => {
    it("reserva exitosamente un turno disponible", async () => {
        const turno   = makeTurno({ estado: "DISPONIBLE", pacienteId: null });
        const updated = { ...turno, estado: "RESERVADO", pacienteId: "paciente-1" };
        turnoRepo.getById.mockResolvedValue(turno);
        turnoRepo.update.mockResolvedValue(updated);

        const result = await turnoService.reservarTurno("turno-1", "paciente-1");
        expect(result.estado).toBe("RESERVADO");
    });

    it("lanza ConflictError si el turno no está disponible", async () => {
        // validarObjectId no lanza nada, validarPacienteExiste tampoco
        // entonces llega al getById y al chequeo de estado
        turnoRepo.getById.mockResolvedValue(makeTurno({ estado: "RESERVADO" }));

        await expect(turnoService.reservarTurno("turno-1", "paciente-1"))
            .rejects.toMatchObject({ statusCode: 409 });
    });

    it("lanza BadRequestError si no se envía pacienteId", async () => {
        await expect(turnoService.reservarTurno("turno-1", ""))
            .rejects.toMatchObject({ statusCode: 400 });
    });

    it("lanza NotFoundError si el turno no existe", async () => {
        turnoRepo.getById.mockResolvedValue(null);

        await expect(turnoService.reservarTurno("turno-1", "paciente-1"))
            .rejects.toMatchObject({ statusCode: 404 });
    });
});

// ─── cancelarTurnoPaciente ────────────────────────────────────────────────────
describe("cancelarTurnoPaciente", () => {
    it("cancela exitosamente con más de 1 hora de anticipación", async () => {
        const turno = makeTurno({ fechaHora: fechaFutura(3), pacienteId: "paciente-1" });
        turnoRepo.getById.mockResolvedValue(turno);
        turnoRepo.updateEstado.mockResolvedValue({ ...turno, estado: "CANCELADO" });

        const result = await turnoService.cancelarTurnoPaciente("turno-1", "paciente-1", "Motivo válido");
        expect(result.estado).toBe("CANCELADO");
    });

    it("lanza UnprocessableEntityError con menos de 1 hora de anticipación", async () => {
        const turno = makeTurno({ fechaHora: fechaFutura(0.5), pacienteId: "paciente-1" });
        turnoRepo.getById.mockResolvedValue(turno);

        await expect(turnoService.cancelarTurnoPaciente("turno-1", "paciente-1", "motivo"))
            .rejects.toMatchObject({ statusCode: 422 });
    });

    it("lanza BadRequestError si no se envía motivo", async () => {
        await expect(turnoService.cancelarTurnoPaciente("turno-1", "paciente-1", ""))
            .rejects.toMatchObject({ statusCode: 400 });
    });

    it("lanza UnprocessableEntityError si el turno no pertenece al paciente", async () => {
        turnoRepo.getById.mockResolvedValue(makeTurno({ pacienteId: "otro-paciente" }));

        await expect(turnoService.cancelarTurnoPaciente("turno-1", "paciente-1", "motivo"))
            .rejects.toMatchObject({ statusCode: 422 });
    });
});

// ─── cancelarTurnoMedico ──────────────────────────────────────────────────────
describe("cancelarTurnoMedico", () => {
    it("cancela exitosamente con más de 1 hora de anticipación", async () => {
        const turno = makeTurno({ fechaHora: fechaFutura(3), medicoId: "medico-1" });
        turnoRepo.getById.mockResolvedValue(turno);
        turnoRepo.updateEstado.mockResolvedValue({ ...turno, estado: "CANCELADO" });

        const result = await turnoService.cancelarTurnoMedico("turno-1", "medico-1", "Motivo válido");
        expect(result.estado).toBe("CANCELADO");
    });

    it("lanza UnprocessableEntityError si el turno no pertenece al médico", async () => {
        turnoRepo.getById.mockResolvedValue(makeTurno({ medicoId: "otro-medico" }));

        await expect(turnoService.cancelarTurnoMedico("turno-1", "medico-1", "motivo"))
            .rejects.toMatchObject({ statusCode: 422 });
    });

    it("lanza BadRequestError si no se envía motivo", async () => {
        await expect(turnoService.cancelarTurnoMedico("turno-1", "medico-1", ""))
            .rejects.toMatchObject({ statusCode: 400 });
    });
});

// ─── marcarRealizado ──────────────────────────────────────────────────────────
describe("marcarRealizado", () => {
    it("marca el turno como realizado", async () => {
        const turno = makeTurno({ estado: "RESERVADO", medicoId: "medico-1" });
        turnoRepo.getById.mockResolvedValue(turno);
        turnoRepo.updateEstado.mockResolvedValue({ ...turno, estado: "REALIZADO" });

        const result = await turnoService.marcarRealizado("turno-1", "medico-1");
        expect(result.estado).toBe("REALIZADO");
    });

    it("lanza UnprocessableEntityError si el turno está cancelado", async () => {
        turnoRepo.getById.mockResolvedValue(makeTurno({ estado: "CANCELADO", medicoId: "medico-1" }));

        await expect(turnoService.marcarRealizado("turno-1", "medico-1"))
            .rejects.toMatchObject({ statusCode: 422 });
    });

    it("lanza UnprocessableEntityError si el turno no pertenece al médico", async () => {
        turnoRepo.getById.mockResolvedValue(makeTurno({ medicoId: "otro-medico" }));

        await expect(turnoService.marcarRealizado("turno-1", "medico-1"))
            .rejects.toMatchObject({ statusCode: 422 });
    });
});

// ─── proponerCambioFecha ──────────────────────────────────────────────────────
describe("proponerCambioFecha", () => {
    const diasSemana = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];
    const nuevaFecha = fechaFutura(72);
    const dia        = diasSemana[nuevaFecha.getDay()];
    const hora       = `${String(nuevaFecha.getHours()).padStart(2, "0")}:00`;
    const horaFin = `${String((nuevaFecha.getHours() + 2) % 24).padStart(2, "0")}:00`; 

    it("registra la propuesta si la nueva fecha tiene disponibilidad", async () => {
        const turno = makeTurno({ medicoId: "medico-1" });
        turnoRepo.getById.mockResolvedValue(turno);
        disponibilidadRepo.getByMedico.mockResolvedValue([
            { medicoId: "medico-1", diaSemana: dia, horaDesde: hora, horaHasta: horaFin },
        ]);
        turnoRepo.getByMedico.mockResolvedValue([]);
        turnoRepo.setPropuestaCambio.mockResolvedValue({
            ...turno,
            propuestaCambio: { estado: "PENDIENTE" },
        });

        const result = await turnoService.proponerCambioFecha(
            "turno-1", nuevaFecha.toISOString(), "MEDICO"
        );
        expect(result.propuestaCambio.estado).toBe("PENDIENTE");
    });

    it("lanza ConflictError si ya hay propuesta pendiente", async () => {
        turnoRepo.getById.mockResolvedValue(makeTurno({
            propuestaCambio: { estado: "PENDIENTE" },
        }));

        await expect(turnoService.proponerCambioFecha("turno-1", nuevaFecha.toISOString(), "MEDICO"))
            .rejects.toMatchObject({ statusCode: 409 });
    });
});