// Mockeamos los repositorios para trabajar con datos no reales
jest.mock('../../src/repositories/disponibilidadRepository', () => ({
    getAll: jest.fn(),
    getById: jest.fn(),
    create: jest.fn(),
    remove: jest.fn()
}));

const disponibilidadService = require('../../src/services/disponibilidadService');
const disponibilidadRepo = require('../../src/repositories/disponibilidadRepository');

describe('DisponibilidadService', () => {

    let fecha;
    let diaSemana;

    beforeEach(() => {
        jest.clearAllMocks();

        // Generamos el dia para los tests
        fecha = new Date();
        fecha.setHours(12, 0, 0, 0); // 15:00 UTC
        diaSemana = ["domingo","lunes","martes","miercoles","jueves","viernes","sabado"][fecha.getDay()];

    });

    // ---- Crear disponibilidad ----
    describe('createDisponibilidad', () => {
        test("Deberia validar si el medicoId existe", () => {
            const disponibilidad = {
                id: 1,
                diaSemana: diaSemana,
                horaDesde: "08:00",
                horaHasta: "18:00"
            }
            expect(() => disponibilidadService.createDisponibilidad(disponibilidad)).toThrow(
                "El medicoId es obligatorio"
            )
        });

        test("Deberia validar que fechaDesde sea menor que fechaHasta", () => {
            const disponibilidad = {
                id: 1,
                medicoId: 1,
                diaSemana: diaSemana,
                horaDesde: "19:00",
                horaHasta: "18:00"
            }
            expect(() => disponibilidadService.createDisponibilidad(disponibilidad)).toThrow(
                "horaDesde debe ser menor que horaHasta"
            )
        });

        test("Deberia validar si la disponibilidad ya está superpuesta en ese medico", () => {

            disponibilidadRepo.getAll.mockReturnValue([{
                id: 1,
                medicoId: 1,
                diaSemana: diaSemana,
                horaDesde: "08:00",
                horaHasta: "08:30"
            }]);

            const disponibilidad = {
                id: 1,
                medicoId: 1,
                diaSemana: diaSemana,
                horaDesde: "08:00",
                horaHasta: "08:30"
            }

            expect(() => disponibilidadService.createDisponibilidad(disponibilidad)).toThrow(
                "Ya existe una disponibilidad superpuesta para ese médico"
            )
        })
    });

    describe('deleteDisponibilidad', () => {
        test("Deberia validar si encuentra la disponibilidad", () => {
            disponibilidadRepo.getById.mockReturnValue(undefined); // simula que no lo encontró

            expect(() => disponibilidadService.deleteDisponibilidad(999)).toThrow(
                "Disponibilidad no encontrada"
            )
        });
    });
});