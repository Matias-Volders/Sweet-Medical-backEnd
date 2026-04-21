// tests/services/turno.service.test.js

jest.mock('../../src/repositories/turnoRepository', () => ({
    getAll: jest.fn(),
    getById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    replace: jest.fn(),
    remove: jest.fn()
}));

jest.mock('../../src/repositories/disponibilidadRepository', () => ({
    getAll: jest.fn()
}));

const turnoService = require('../../src/services/turnoService');
const turnoRepo = require('../../src/repositories/turnoRepository');
const disponibilidadRepo = require('../../src/repositories/disponibilidadRepository');

const DIAS = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];

const crearFechaFutura = (dias = 1, hora = 10, minutos = 0) => {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + dias);
    fecha.setHours(hora, minutos, 0, 0);
    return fecha;
};

const obtenerDiaSemana = (fecha) => DIAS[fecha.getDay()];

describe('TurnoService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getTurnoById', () => {
        test('Deberia devolver un turno si existe', () => {
            const turno = {
                id: "1",
                medicoId: "1",
                pacienteId: "10",
                fechaHora: crearFechaFutura(1, 10, 0).toISOString()
            };

            turnoRepo.getById.mockReturnValue(turno);

            const result = turnoService.getTurnoById("1");

            expect(turnoRepo.getById).toHaveBeenCalledWith("1");
            expect(result).toEqual(turno);
        });

        test('Deberia rechazar si el turno no existe', () => {
            turnoRepo.getById.mockReturnValue(undefined);

            expect(() => turnoService.getTurnoById("999")).toThrow(
                "Turno no encontrado"
            );
        });
    });

    describe('createTurno', () => {
        test('Deberia crear el turno', () => {
            const fecha = crearFechaFutura(1, 12, 0);
            const diaSemana = obtenerDiaSemana(fecha);

            disponibilidadRepo.getAll.mockReturnValue([{
                medicoId: "1",
                diaSemana,
                horaDesde: "08:00",
                horaHasta: "18:00"
            }]);

            turnoRepo.getAll.mockReturnValue([]);

            const turno = {
                id: "10",
                medicoId: "1",
                pacienteId: "2",
                fechaHora: fecha.toISOString()
            };

            turnoRepo.create.mockReturnValue(turno);

            const result = turnoService.createTurno(turno);

            expect(turnoRepo.create).toHaveBeenCalledWith(turno);
            expect(result).toEqual(turno);
        });

        test('Deberia rechazar el turno si el medicoId no fue enviado', () => {
            const turno = {
                pacienteId: "2",
                fechaHora: crearFechaFutura(1, 12, 0).toISOString()
            };

            expect(() => turnoService.createTurno(turno)).toThrow(
                "El medicoId es obligatorio"
            );
        });

        test('Deberia rechazar el turno si el pacienteId no fue enviado', () => {
            const turno = {
                medicoId: "1",
                fechaHora: crearFechaFutura(1, 12, 0).toISOString()
            };

            expect(() => turnoService.createTurno(turno)).toThrow(
                "El pacienteId es obligatorio"
            );
        });

        test('Deberia rechazar el turno si la fecha no fue enviada', () => {
            const turno = {
                medicoId: "1",
                pacienteId: "2"
            };

            expect(() => turnoService.createTurno(turno)).toThrow(
                "La fechaHora es obligatoria"
            );
        });

        test('Deberia rechazar el turno si la fechaHora es en el pasado', () => {
            const ayer = new Date();
            ayer.setDate(ayer.getDate() - 1);

            const turno = {
                medicoId: "1",
                pacienteId: "2",
                fechaHora: ayer.toISOString()
            };

            expect(() => turnoService.createTurno(turno)).toThrow(
                "No se puede reservar un turno en el pasado"
            );
        });

        test('Deberia rechazar el turno si la fechaHora tiene formato invalido', () => {
            const turno = {
                medicoId: "1",
                pacienteId: "2",
                fechaHora: "esta-no-es-una-fecha"
            };

            expect(() => turnoService.createTurno(turno)).toThrow(
                "La fechaHora es inválida"
            );
        });

        test('Deberia rechazar si ya existe un turno para ese medico en ese horario', () => {
            const fecha = crearFechaFutura(1, 12, 0);
            const diaSemana = obtenerDiaSemana(fecha);

            disponibilidadRepo.getAll.mockReturnValue([{
                medicoId: "1",
                diaSemana,
                horaDesde: "08:00",
                horaHasta: "18:00"
            }]);

            turnoRepo.getAll.mockReturnValue([{
                id: "99",
                medicoId: "1",
                pacienteId: "4",
                fechaHora: fecha.toISOString()
            }]);

            const turno = {
                medicoId: "1",
                pacienteId: "2",
                fechaHora: fecha.toISOString()
            };

            expect(() => turnoService.createTurno(turno)).toThrow(
                "Ya existe un turno reservado para ese médico en ese horario"
            );
        });

        test('Deberia rechazar si el medico no tiene disponibilidad', () => {
            const fecha = crearFechaFutura(1, 12, 0);

            disponibilidadRepo.getAll.mockReturnValue([]);
            turnoRepo.getAll.mockReturnValue([]);

            const turno = {
                medicoId: "1",
                pacienteId: "2",
                fechaHora: fecha.toISOString()
            };

            expect(() => turnoService.createTurno(turno)).toThrow(
                "El médico no tiene disponibilidad para ese día y horario"
            );
        });

        test('Deberia rechazar si el turno cae fuera del horario disponible', () => {
            const fecha = crearFechaFutura(1, 20, 0);
            const diaSemana = obtenerDiaSemana(fecha);

            disponibilidadRepo.getAll.mockReturnValue([{
                medicoId: "1",
                diaSemana,
                horaDesde: "08:00",
                horaHasta: "18:00"
            }]);

            turnoRepo.getAll.mockReturnValue([]);

            const turno = {
                medicoId: "1",
                pacienteId: "2",
                fechaHora: fecha.toISOString()
            };

            expect(() => turnoService.createTurno(turno)).toThrow(
                "El médico no tiene disponibilidad para ese día y horario"
            );
        });

        test('Deberia rechazar si el turno es en un dia distinto a la disponibilidad', () => {
            const fecha = crearFechaFutura(1, 12, 0);

            const otroDia = DIAS[(fecha.getDay() + 1) % 7];

            disponibilidadRepo.getAll.mockReturnValue([{
                medicoId: "1",
                diaSemana: otroDia,
                horaDesde: "08:00",
                horaHasta: "18:00"
            }]);

            turnoRepo.getAll.mockReturnValue([]);

            const turno = {
                medicoId: "1",
                pacienteId: "2",
                fechaHora: fecha.toISOString()
            };

            expect(() => turnoService.createTurno(turno)).toThrow(
                "El médico no tiene disponibilidad para ese día y horario"
            );
        });
    });

    describe('updateTurno (PATCH)', () => {
        test('Deberia actualizar parcialmente un turno existente', () => {
            const fechaVieja = crearFechaFutura(1, 10, 0);
            const fechaNueva = crearFechaFutura(1, 11, 0);

            const turnoExistente = {
                id: "1",
                medicoId: "1",
                pacienteId: "10",
                fechaHora: fechaVieja.toISOString()
            };

            const cambios = {
                fechaHora: fechaNueva.toISOString()
            };

            turnoRepo.getById.mockReturnValue(turnoExistente);
            turnoRepo.getAll.mockReturnValue([turnoExistente]);

            disponibilidadRepo.getAll.mockReturnValue([{
                medicoId: "1",
                diaSemana: obtenerDiaSemana(fechaNueva),
                horaDesde: "08:00",
                horaHasta: "18:00"
            }]);

            turnoRepo.update.mockReturnValue({
                ...turnoExistente,
                ...cambios
            });

            const result = turnoService.updateTurno("1", cambios);

            expect(turnoRepo.update).toHaveBeenCalledWith("1", cambios);
            expect(result).toEqual({
                ...turnoExistente,
                ...cambios
            });
        });

        test('Deberia rechazar el patch si el turno no existe', () => {
            turnoRepo.getById.mockReturnValue(undefined);

            expect(() => turnoService.updateTurno("999", {
                fechaHora: crearFechaFutura(1, 11, 0).toISOString()
            })).toThrow("Turno no encontrado");

            expect(turnoRepo.update).not.toHaveBeenCalled();
        });

        test('Deberia mantener los valores viejos si en el patch no vienen todos los campos', () => {
            const fechaVieja = crearFechaFutura(1, 10, 0);

            const turnoExistente = {
                id: "1",
                medicoId: "1",
                pacienteId: "10",
                fechaHora: fechaVieja.toISOString()
            };

            const cambios = {
                pacienteId: "99"
            };

            turnoRepo.getById.mockReturnValue(turnoExistente);
            turnoRepo.getAll.mockReturnValue([turnoExistente]);

            disponibilidadRepo.getAll.mockReturnValue([{
                medicoId: "1",
                diaSemana: obtenerDiaSemana(fechaVieja),
                horaDesde: "08:00",
                horaHasta: "18:00"
            }]);

            turnoRepo.update.mockReturnValue({
                ...turnoExistente,
                ...cambios
            });

            const result = turnoService.updateTurno("1", cambios);

            expect(turnoRepo.update).toHaveBeenCalledWith("1", cambios);
            expect(result).toEqual({
                ...turnoExistente,
                ...cambios
            });
        });

        test('Deberia rechazar el patch si el nuevo horario no tiene disponibilidad', () => {
            const fechaVieja = crearFechaFutura(1, 10, 0);
            const fechaNueva = crearFechaFutura(1, 20, 0);

            const turnoExistente = {
                id: "1",
                medicoId: "1",
                pacienteId: "10",
                fechaHora: fechaVieja.toISOString()
            };

            const cambios = {
                fechaHora: fechaNueva.toISOString()
            };

            turnoRepo.getById.mockReturnValue(turnoExistente);
            turnoRepo.getAll.mockReturnValue([turnoExistente]);

            disponibilidadRepo.getAll.mockReturnValue([{
                medicoId: "1",
                diaSemana: obtenerDiaSemana(fechaNueva),
                horaDesde: "08:00",
                horaHasta: "18:00"
            }]);

            expect(() => turnoService.updateTurno("1", cambios)).toThrow(
                "El médico no tiene disponibilidad para ese día y horario"
            );
        });

        test('Deberia rechazar el patch si genera un turno duplicado', () => {
            const fechaVieja = crearFechaFutura(1, 10, 0);
            const fechaDuplicada = crearFechaFutura(1, 12, 0);

            const turnoExistente = {
                id: "1",
                medicoId: "1",
                pacienteId: "10",
                fechaHora: fechaVieja.toISOString()
            };

            const otroTurno = {
                id: "2",
                medicoId: "1",
                pacienteId: "30",
                fechaHora: fechaDuplicada.toISOString()
            };

            const cambios = {
                fechaHora: fechaDuplicada.toISOString()
            };

            turnoRepo.getById.mockReturnValue(turnoExistente);
            turnoRepo.getAll.mockReturnValue([turnoExistente, otroTurno]);

            disponibilidadRepo.getAll.mockReturnValue([{
                medicoId: "1",
                diaSemana: obtenerDiaSemana(fechaDuplicada),
                horaDesde: "08:00",
                horaHasta: "18:00"
            }]);

            expect(() => turnoService.updateTurno("1", cambios)).toThrow(
                "Ya existe un turno reservado para ese médico en ese horario"
            );
        });
    });

    describe('replaceTurno (PUT)', () => {
        test('Deberia reemplazar completamente un turno existente', () => {
            const fechaVieja = crearFechaFutura(1, 10, 0);
            const fechaNueva = crearFechaFutura(2, 15, 0);

            const turnoExistente = {
                id: "1",
                medicoId: "1",
                pacienteId: "10",
                fechaHora: fechaVieja.toISOString()
            };

            const nuevoTurno = {
                medicoId: "2",
                pacienteId: "30",
                fechaHora: fechaNueva.toISOString()
            };

            turnoRepo.getById.mockReturnValue(turnoExistente);
            turnoRepo.getAll.mockReturnValue([turnoExistente]);

            disponibilidadRepo.getAll.mockReturnValue([{
                medicoId: "2",
                diaSemana: obtenerDiaSemana(fechaNueva),
                horaDesde: "14:00",
                horaHasta: "18:00"
            }]);

            turnoRepo.replace.mockReturnValue({
                id: "1",
                ...nuevoTurno
            });

            const result = turnoService.replaceTurno("1", nuevoTurno);

            expect(turnoRepo.replace).toHaveBeenCalledWith("1", nuevoTurno);
            expect(result).toEqual({
                id: "1",
                ...nuevoTurno
            });
        });

        test('Deberia rechazar el put si el turno no existe', () => {
            turnoRepo.getById.mockReturnValue(undefined);

            expect(() => turnoService.replaceTurno("999", {
                medicoId: "2",
                pacienteId: "30",
                fechaHora: crearFechaFutura(2, 15, 0).toISOString()
            })).toThrow("Turno no encontrado");

            expect(turnoRepo.replace).not.toHaveBeenCalled();
        });

        test('Deberia rechazar el put si el nuevo turno no tiene disponibilidad', () => {
            const fechaVieja = crearFechaFutura(1, 10, 0);
            const fechaNueva = crearFechaFutura(2, 23, 0);

            const turnoExistente = {
                id: "1",
                medicoId: "1",
                pacienteId: "10",
                fechaHora: fechaVieja.toISOString()
            };

            const nuevoTurno = {
                medicoId: "2",
                pacienteId: "30",
                fechaHora: fechaNueva.toISOString()
            };

            turnoRepo.getById.mockReturnValue(turnoExistente);
            turnoRepo.getAll.mockReturnValue([turnoExistente]);

            disponibilidadRepo.getAll.mockReturnValue([{
                medicoId: "2",
                diaSemana: obtenerDiaSemana(fechaNueva),
                horaDesde: "14:00",
                horaHasta: "18:00"
            }]);

            expect(() => turnoService.replaceTurno("1", nuevoTurno)).toThrow(
                "El médico no tiene disponibilidad para ese día y horario"
            );
        });

        test('Deberia rechazar el put si genera un turno duplicado', () => {
            const fechaVieja = crearFechaFutura(1, 10, 0);
            const fechaDuplicada = crearFechaFutura(2, 15, 0);

            const turnoExistente = {
                id: "1",
                medicoId: "1",
                pacienteId: "10",
                fechaHora: fechaVieja.toISOString()
            };

            const otroTurno = {
                id: "2",
                medicoId: "2",
                pacienteId: "40",
                fechaHora: fechaDuplicada.toISOString()
            };

            const nuevoTurno = {
                medicoId: "2",
                pacienteId: "30",
                fechaHora: fechaDuplicada.toISOString()
            };

            turnoRepo.getById.mockReturnValue(turnoExistente);
            turnoRepo.getAll.mockReturnValue([turnoExistente, otroTurno]);

            disponibilidadRepo.getAll.mockReturnValue([{
                medicoId: "2",
                diaSemana: obtenerDiaSemana(fechaDuplicada),
                horaDesde: "14:00",
                horaHasta: "18:00"
            }]);

            expect(() => turnoService.replaceTurno("1", nuevoTurno)).toThrow(
                "Ya existe un turno reservado para ese médico en ese horario"
            );
        });
    });

    describe('deleteTurno', () => {
        test('Deberia validar si se cancela con menos de 1 hora de anticipacion', () => {
            const in30Minutos = new Date(Date.now() + 30 * 60 * 1000);

            turnoRepo.getById.mockReturnValue({
                id: "1",
                medicoId: "1",
                pacienteId: "2",
                fechaHora: in30Minutos.toISOString()
            });

            expect(() => turnoService.deleteTurno("1")).toThrow(
                "No se puede cancelar con menos de 1 hora"
            );
        });

        test('Deberia eliminar el turno si faltan mas de 1 hora', () => {
            const in2Hours = new Date(Date.now() + 2 * 60 * 60 * 1000);

            turnoRepo.getById.mockReturnValue({
                id: "1",
                medicoId: "1",
                pacienteId: "2",
                fechaHora: in2Hours.toISOString()
            });

            turnoService.deleteTurno("1");

            expect(turnoRepo.remove).toHaveBeenCalledWith("1");
        });

        test('Deberia validar si se encuentra el turno', () => {
            turnoRepo.getById.mockReturnValue(undefined);

            expect(() => turnoService.deleteTurno("999")).toThrow(
                "Turno no encontrado"
            );
        });

        test('Deberia rechazar el delete si la fecha del turno es invalida', () => {
            turnoRepo.getById.mockReturnValue({
                id: "1",
                medicoId: "1",
                pacienteId: "2",
                fechaHora: "fecha-invalida"
            });

            expect(() => turnoService.deleteTurno("1")).toThrow(
                "La fecha del turno es inválida"
            );
        });
    });
});