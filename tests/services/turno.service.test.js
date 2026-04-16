const turnoService = require('../../src/services/turnoService');

describe('TurnoService', () => {
    //all tests
    test('should not allow cancellation less than 1 hour before.', () => {
        // 1) Preparar los datos
        const turno = { id: 1, fechaHora: new Date() };
        // 2) Llamar a la funcion
        const result = turnoService.createTurno(turno);
        // 3) Chequear el resultado
        expect(result).toBe(true);
        //expect(result).toBe(true)           // strict equality
        //expect(result).toEqual({ id: 1 })   // deep equality (objects)
        //expect(result).toBeNull()           // checks null
        //expect(fn).toThrow()                // checks if a function throws an error
    });
});
