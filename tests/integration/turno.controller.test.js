const request = require('supertest');
const mongoose = require('mongoose')
const { MongoMemoryServer } = require('mongodb-memory-server')
const Paciente = require('../../src/db/schemas/PacienteSchema');
const app = require('../../src/app')

let mongod;

// Establece la conexión
beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
});

// Cierra la conexión
afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
});

describe('TurnoController - Integración', () => {

    test('GET /healtcheck deberia devolver 200', async () => {
        const res = await request(app)
            .get('/health');
        expect(res.status).toBe(200);

    })

    test('GET /turnos/buscar deberia devolver 200 y resultados paginados', async () => {
        // Creamos al usuario
        const paciente = await Paciente.create({
            nombre: "Juan Perez",
            dni: '20456789',
            usuario: "jperez",
        });

        const res = await request(app)
            .get('/turnos/buscar')
            .query({ pacienteId: paciente._id.toString(), estado: 'DISPONIBLE', page: 1, limit: 5});
        console.log(res.status, res.body);
        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('resultados');
        expect(Array.isArray(res.body.resultados)).toBe(true);
        expect(res.body).toHaveProperty('totalPages');
    });
});

