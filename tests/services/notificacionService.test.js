const service = require("../../src/services/notificacionServices");

jest.mock("../../src/repositories/notificacionRepository");
jest.mock("../../src/utils/validacionesUtils");
jest.mock("../../src/repositories/medicoRepository");
jest.mock("../../src/repositories/pacienteRepository");
jest.mock("../../src/repositories/servicioRepository");
jest.mock("../../src/repositories/turnoRepository");

const repo = require("../../src/repositories/notificacionRepository");
const validacionesUtils = require("../../src/utils/validacionesUtils");
const medicoRepo = require("../../src/repositories/medicoRepository");
const pacienteRepo = require("../../src/repositories/pacienteRepository");
const servicioRepo = require("../../src/repositories/servicioRepository");
const turnoRepo = require("../../src/repositories/turnoRepository");

beforeEach(() => {
    jest.clearAllMocks();

    validacionesUtils.validarUsuarioExiste.mockResolvedValue({
        _id: "usuario-1",
        rol: "PACIENTE",
        perfilId: "paciente-1",
    });

    validacionesUtils.validarNotificacionExiste.mockResolvedValue({
        _id: "notif-1",
    });
});

describe("notificacionService - consultas", () => {
    it("obtiene notificaciones no leídas de un usuario", async () => {
        const notificaciones = [{ _id: "notif-1", leida: false }];
        repo.getNoLeidasByUserId.mockResolvedValue(notificaciones);

        const result = await service.getNoLeidasByUserId("usuario-1");

        expect(validacionesUtils.validarUsuarioExiste).toHaveBeenCalledWith("usuario-1");
        expect(repo.getNoLeidasByUserId).toHaveBeenCalledWith("usuario-1");
        expect(result).toEqual(notificaciones);
    });

    it("obtiene notificaciones leídas de un usuario", async () => {
        const notificaciones = [{ _id: "notif-1", leida: true }];
        repo.getLeidasByUserId.mockResolvedValue(notificaciones);

        const result = await service.getLeidasByUserId("usuario-1");

        expect(validacionesUtils.validarUsuarioExiste).toHaveBeenCalledWith("usuario-1");
        expect(repo.getLeidasByUserId).toHaveBeenCalledWith("usuario-1");
        expect(result).toEqual(notificaciones);
    });

    it("marca una notificación como leída", async () => {
        const actualizada = { _id: "notif-1", leida: true };
        repo.marcarComoLeida.mockResolvedValue(actualizada);

        const result = await service.marcarComoLeida("notif-1");

        expect(validacionesUtils.validarNotificacionExiste).toHaveBeenCalledWith("notif-1");
        expect(repo.marcarComoLeida).toHaveBeenCalledWith("notif-1");
        expect(result).toEqual(actualizada);
    });
});

describe("notificacionService - creación por eventos", () => {
    it("crea notificación para el médico cuando un paciente reserva un turno", async () => {
        const turno = {
            _id: "turno-1",
            medicoId: "medico-1",
            pacienteId: "paciente-1",
            servicioId: "servicio-1",
            fechaHora: new Date("2026-06-10T10:00:00"),
        };

        pacienteRepo.getById.mockResolvedValue({
            _id: "paciente-1",
            nombre: "Ana Paciente",
            usuarioId: "usuario-paciente-1",
        });

        medicoRepo.getById.mockResolvedValue({
            _id: "medico-1",
            nombre: "Dra. López",
            usuarioId: "usuario-medico-1",
        });

        servicioRepo.getById.mockResolvedValue({
            _id: "servicio-1",
            nombre: "Cardiología",
        });

        repo.create.mockImplementation(async (data) => data);

        const result = await service.notificarTurnoReservado(turno);

        expect(repo.create).toHaveBeenCalledWith(expect.objectContaining({
            destinatario: "usuario-medico-1",
            remitente: "usuario-paciente-1",
            tipo: "TURNO_RESERVADO",
            turnoId: "turno-1",
            leida: false,
        }));

        expect(result.mensaje).toContain("Ana Paciente reservó un turno de Cardiología");
    });

    it("genera recordatorios para los turnos reservados de mañana de un usuario", async () => {
        validacionesUtils.validarUsuarioExiste.mockResolvedValue({
            _id: "usuario-paciente-1",
            rol: "PACIENTE",
            perfilId: "paciente-1",
        });

        turnoRepo.buscar.mockResolvedValue({
            resultados: [
                { _id: "turno-1", fechaHora: new Date() },
                { _id: "turno-2", fechaHora: new Date() },
            ],
        });

        repo.create.mockImplementation(async (data) => data);

        const result = await service.generarRecordatoriosManiana("usuario-paciente-1");

        expect(turnoRepo.buscar).toHaveBeenCalledWith({
            filtros: expect.objectContaining({
                estado: "RESERVADO",
                pacienteId: "paciente-1",
            }),
        });

        expect(repo.create).toHaveBeenCalledTimes(2);
        expect(result).toHaveLength(2);
    });
});
