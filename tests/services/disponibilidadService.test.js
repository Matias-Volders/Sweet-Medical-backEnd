const disponibilidadService = require("../../src/services/disponibilidadService");

jest.mock("../../src/repositories/disponibilidadRepository");
jest.mock("../../src/utils/validacionesUtils");
jest.mock("../../src/services/servicioService");

const repo              = require("../../src/repositories/disponibilidadRepository");
const validacionesUtils = require("../../src/utils/validacionesUtils");
const servicioService   = require("../../src/services/servicioService");

const makeDisp = (overrides = {}) => ({
    _id:       "disp-1",
    medicoId:  "medico-1",
    diaSemana: "lunes",
    horaDesde: "09:00",
    horaHasta: "12:00",
    ...overrides,
});

beforeEach(() => {
    jest.clearAllMocks();
    validacionesUtils.validarMedicoExiste.mockResolvedValue(undefined);
    servicioService.getServicioById.mockResolvedValue({ _id: "servicio-1", activo: true });
});

// ─── getDisponibilidadById ────────────────────────────────────────────────────
describe("getDisponibilidadById", () => {
    it("devuelve la disponibilidad cuando existe", async () => {
        const disp = makeDisp();
        repo.getById.mockResolvedValue(disp);

        const result = await disponibilidadService.getDisponibilidadById("disp-1");
        expect(result).toEqual(disp);
    });

    it("lanza NotFoundError si no existe", async () => {
        repo.getById.mockResolvedValue(null);

        await expect(disponibilidadService.getDisponibilidadById("inexistente"))
            .rejects.toMatchObject({ statusCode: 404 });
    });
});

// ─── createDisponibilidad ─────────────────────────────────────────────────────
describe("createDisponibilidad", () => {
    const dataValida = {
        medicoId:   "medico-1",
        servicioId: "servicio-1",
        diaSemana:  "lunes",
        horaDesde:  "09:00",
        horaHasta:  "12:00",
    };

    beforeEach(() => {
        repo.getByMedico.mockResolvedValue([]);
        repo.create.mockResolvedValue(makeDisp());
    });

    it("crea la disponibilidad con datos válidos", async () => {
        const result = await disponibilidadService.createDisponibilidad(dataValida);
        expect(repo.create).toHaveBeenCalled();
        expect(result).toBeDefined();
    });

    it("lanza BadRequestError si falta medicoId", async () => {
        await expect(disponibilidadService.createDisponibilidad({ ...dataValida, medicoId: "" }))
            .rejects.toMatchObject({ statusCode: 400 });
    });

    it("lanza BadRequestError si el día es inválido", async () => {
        await expect(disponibilidadService.createDisponibilidad({ ...dataValida, diaSemana: "lunderoles" }))
            .rejects.toMatchObject({ statusCode: 400 });
    });

    it("lanza BadRequestError si horaDesde >= horaHasta", async () => {
        await expect(disponibilidadService.createDisponibilidad({ ...dataValida, horaDesde: "13:00", horaHasta: "09:00" }))
            .rejects.toMatchObject({ statusCode: 400 });
    });

    it("lanza ConflictError si hay superposición de horarios", async () => {
        repo.getByMedico.mockResolvedValue([makeDisp({ horaDesde: "08:00", horaHasta: "11:00" })]);

        await expect(disponibilidadService.createDisponibilidad(dataValida))
            .rejects.toMatchObject({ statusCode: 409 });
    });

    it("normaliza el día (acepta 'miércoles' con tilde)", async () => {
        await disponibilidadService.createDisponibilidad({ ...dataValida, diaSemana: "miércoles" });
        expect(repo.create).toHaveBeenCalledWith(expect.objectContaining({ diaSemana: "miercoles" }));
    });
});

// ─── updateDisponibilidad ─────────────────────────────────────────────────────
describe("updateDisponibilidad", () => {
    it("actualiza exitosamente", async () => {
        const disp    = makeDisp();
        const updated = { ...disp, horaHasta: "14:00" };
        repo.getById.mockResolvedValue(disp);
        repo.getByMedico.mockResolvedValue([disp]);
        repo.update.mockResolvedValue(updated);

        const result = await disponibilidadService.updateDisponibilidad("disp-1", { horaHasta: "14:00" });
        expect(result.horaHasta).toBe("14:00");
    });

    it("lanza NotFoundError si no existe", async () => {
        repo.getById.mockResolvedValue(null);

        await expect(disponibilidadService.updateDisponibilidad("inexistente", {}))
            .rejects.toMatchObject({ statusCode: 404 });
    });

    it("lanza ConflictError si el nuevo horario se superpone con otro", async () => {
        const disp      = makeDisp();
        const conflicto = makeDisp({ _id: "disp-2", horaDesde: "11:00", horaHasta: "15:00" });
        repo.getById.mockResolvedValue(disp);
        repo.getByMedico.mockResolvedValue([disp, conflicto]);

        await expect(disponibilidadService.updateDisponibilidad("disp-1", { horaDesde: "10:00", horaHasta: "13:00" }))
            .rejects.toMatchObject({ statusCode: 409 });
    });
});

// ─── deleteDisponibilidad ─────────────────────────────────────────────────────
describe("deleteDisponibilidad", () => {
    it("elimina exitosamente", async () => {
        repo.getById.mockResolvedValue(makeDisp());
        repo.remove.mockResolvedValue(true);

        await expect(disponibilidadService.deleteDisponibilidad("disp-1")).resolves.not.toThrow();
        expect(repo.remove).toHaveBeenCalledWith("disp-1");
    });

    it("lanza NotFoundError si no existe", async () => {
        repo.getById.mockResolvedValue(null);

        await expect(disponibilidadService.deleteDisponibilidad("inexistente"))
            .rejects.toMatchObject({ statusCode: 404 });
    });
});