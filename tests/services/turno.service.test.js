// Mockeamos los repositorios para trabajar con datos no reales
jest.mock('../../src/repositories/turnoRepository', () => ({
    getAll: jest.fn(),
    getById: jest.fn(),
    create: jest.fn(),
    remove: jest.fn()
}));

jest.mock('../../src/repositories/disponibilidadRepository', () => ({
    getAll: jest.fn()
}));

const turnoService = require('../../src/services/turnoService');
const turnoRepo = require('../../src/repositories/turnoRepository');
const disponibilidadRepo = require('../../src/repositories/disponibilidadRepository');

describe('TurnoService', () => {

    let tomorrow;

    beforeEach(() => {
        jest.clearAllMocks();

        // Generamos el dia para los tests
        tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(12, 0, 0, 0); // 15:00 UTC

    });

    // ---- Crear turno ----
    describe('createTurno', () => {
        test('Deberia crear el turno', () => {

            const diaSemana = ["domingo","lunes","martes","miercoles","jueves","viernes","sabado"][tomorrow.getDay()];

            // Preaparamos lso datos
            disponibilidadRepo.getAll.mockReturnValue([{
                medicoId: 1,
                diaSemana: diaSemana,
                horaDesde: "08:00",
                horaHasta: "18:00"
            }]);

            turnoRepo.getAll.mockReturnValue([]);
            turnoRepo.create.mockReturnValue({ id: 1, medicoId: 1, pacienteId: 2 });

            const turno = {medicoId: 1, pacienteId: 2, fechaHora: tomorrow.toISOString()};
            const result = turnoService.createTurno(turno);
            expect(result).toBeDefined();
        });

        test('Deberia rechazar el turno si el medicoId no fue enviado', () => {

            const turno = {
                pacienteId: 2,
                fechaHora: tomorrow.toISOString()
            };

            expect(() => turnoService.createTurno(turno)).toThrow(
                "El medicoId es obligatorio"
            );
        })

        test('Deberia rechazar el turno si el pacienteId no fue enviado', () => {

            const turno = {
                medicoId: 1,
                fechaHora: tomorrow.toISOString()
            };

            expect(() => turnoService.createTurno(turno)).toThrow(
                "El pacienteId es obligatorio"
            );
        })

        test('Deberia rechazar el turno si la fecha no fue enviada', () => {

            const turno = {
                medicoId: 1,
                pacienteId: 2
            };

            expect(() => turnoService.createTurno(turno)).toThrow(
                "La fechaHora es obligatoria"
            );
        })

        test("Deberia rechazar el turno si la fechaHora es en el pasado", () => {
           const yesterday = new Date();
           yesterday.setDate(yesterday.getDate() - 1);

           const turno = {
               medicoId: 1,
               pacienteId: 2,
               fechaHora: yesterday.toISOString()
           };

           expect(() => turnoService.createTurno(turno)).toThrow(
               "No se puede reservar un turno en el pasado"
           );
        });

        test("Deberia rechazar el turno si la fechaHora tiene formato invalido", () => {
           const turno = {
               medicoId: 1,
               pacienteId: 2,
               fechaHora: "4444"
           };
           expect(() => turnoService.createTurno(turno)).toThrow(
               "La fechaHora es inválida"
           );
        });

        test('Deberia rechazar si ya existe un turno para ese medico en ese horario', () => {
            const diaSemana = ["domingo","lunes","martes","miercoles","jueves","viernes","sabado"][tomorrow.getDay()];

            disponibilidadRepo.getAll.mockReturnValue([{
                medicoId: 1,
                diaSemana: diaSemana,
                horaDesde: "08:00",
                horaHasta: "18:00"
            }]);

            turnoRepo.getAll.mockReturnValue([{
                medicoId: 1,
                pacienteId: 4,
                fechaHora: tomorrow.toISOString()
            }]);

            const turno = { medicoId: 1, pacienteId: 2, fechaHora: tomorrow.toISOString() }

            expect(() => turnoService.createTurno(turno)).toThrow(
                "Ya existe un turno reservado para ese médico en ese horario"
            );
        });

            test('Deberìa validar si el medico tiene disponibilidad', () => {
            disponibilidadRepo.getAll.mockReturnValue([]);
            turnoRepo.getAll.mockReturnValue([]);

            const turno = {
                medicoId: 1,
                pacienteId: 2,
                fechaHora: tomorrow.toISOString()
            };

            expect(() => turnoService.createTurno(turno)).toThrow(
                "El médico no tiene disponibilidad para ese día y horario"
            );
        })
    })

    // ---- Cancelar turno ----
    describe('deleteTurno', () => {
        test('Deberia validar si se cancela con menos de 1 hora de anticipacion', () => {
           // date 30 minutos antes
           const in30Minutos = new Date(Date.now() + 30 * 60 * 1000);

           turnoRepo.getById.mockReturnValue({
              id: 1,
              medicoId: 1,
              pacienteId: 2,
              fechaHora: in30Minutos.toISOString()
           });

           expect(() => turnoService.deleteTurno(1)).toThrow(
               "No se puede cancelar con menos de 1 hora"
           )
        });

        test('Deberia validar si se encuentra el turno', () => {
            turnoRepo.getById.mockReturnValue(undefined); // simula que no lo encontró


            expect(() => turnoService.deleteTurno(999)).toThrow(
                "Turno no encontrado"
            )
        });

    });
});