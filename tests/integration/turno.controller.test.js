process.env.NODE_ENV = "test";

const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const Paciente = require('../../src/db/schemas/PacienteSchema');
const app = require("../../src/app");
const jwt = require('jsonwebtoken');

let mongod;

jest.setTimeout(30000);

const DIAS_SEMANA = [
    "domingo",
    "lunes",
    "martes",
    "miercoles",
    "jueves",
    "viernes",
    "sabado",
];

const crearFechaFutura = (hora = 10, minutos = 0) => {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + 7);
    fecha.setHours(hora, minutos, 0, 0);
    return fecha;
};

const obtenerDiaSemana = (fecha) => {
    return DIAS_SEMANA[fecha.getDay()];
};

const token = jwt.sign(
    { id: "000000000000000000000001", rol: "MEDICO" },
    process.env.JWT_SECRET || "mi_clave_secreta"
);

beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
});

beforeEach(async () => {
    await mongoose.connection.dropDatabase();
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
});

describe("TurnoController - Integración", () => {
    test("GET /health debería devolver 200", async () => {
        const res = await request(app).get("/health");

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ status: "ok" });
    });

    test('GET /turnos/buscar deberia devolver 200 y resultados paginados', async () => {
        // Creamos al usuario
        const paciente = await Paciente.create({
            nombre: "Juan Perez",
            dni: '20456789',
            usuario: "jperez",
        });

        const res = await request(app)
            .get('/turnos/buscar')
            .set("Authorization", `Bearer ${token}`)
            .query({ pacienteId: paciente._id.toString(), estado: 'DISPONIBLE', page: 1, limit: 5});
        console.log(res.status, res.body);
        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('resultados');
        expect(Array.isArray(res.body.resultados)).toBe(true);
        expect(res.body).toHaveProperty('totalPages');
    });

    test("POST /disponibilidades debería crear una disponibilidad para un médico", async () => {
        const servicioRes = await request(app)
            .post("/servicios")
            .set("Authorization", `Bearer ${token}`)
            .send({
                nombre: "Cardiología",
                tipo: "ESPECIALIDAD",
                duracionMinutos: 30,
                precioBase: 10000,
            });

        expect(servicioRes.status).toBe(201);

        const medicoRes = await request(app)
            .post("/medicos")
            .set("Authorization", `Bearer ${token}`)
            .send({
                nombre: "Dra. Gómez",
                matricula: "MN12345",
                usuario: "dra.gomez",
                email: "dra.gomez@test.com",
                password: "123456",
                sedes: ["Centro"],
            });

        expect(medicoRes.status).toBe(201);

        const fechaTurno = crearFechaFutura(10, 0);

        const disponibilidadRes = await request(app)
            .post("/disponibilidades")
            .set("Authorization", `Bearer ${token}`)
            .send({
                medicoId: medicoRes.body._id,
                servicioId: servicioRes.body._id,
                diaSemana: obtenerDiaSemana(fechaTurno),
                horaDesde: "09:00",
                horaHasta: "12:00",
            });

        expect(disponibilidadRes.status).toBe(201);
        expect(disponibilidadRes.body).toHaveProperty("_id");
        expect(disponibilidadRes.body.medicoId).toBe(medicoRes.body._id);
        expect(disponibilidadRes.body.servicioId).toBe(servicioRes.body._id);
        expect(disponibilidadRes.body.horaDesde).toBe("09:00");
        expect(disponibilidadRes.body.horaHasta).toBe("12:00");
    });

    test("POST /turnos debería crear un turno disponible si existe disponibilidad médica", async () => {
        const servicioRes = await request(app)
            .post("/servicios")
            .set("Authorization", `Bearer ${token}`)
            .send({
                nombre: "Dermatología",
                tipo: "ESPECIALIDAD",
                duracionMinutos: 30,
                precioBase: 8000,
            });

        const medicoRes = await request(app)
            .post("/medicos")
            .set("Authorization", `Bearer ${token}`)
            .send({
                nombre: "Dr. Pérez",
                matricula: "MN67890",
                usuario: "dr.perez",
                email: "dr.perez@test.com",
                password: "123456",
                sedes: ["Sede Norte"],
            });

        const fechaTurno = crearFechaFutura(10, 0);

        await request(app)
            .post("/disponibilidades")
            .set("Authorization", `Bearer ${token}`)
            .send({
                medicoId: medicoRes.body._id,
                servicioId: servicioRes.body._id,
                diaSemana: obtenerDiaSemana(fechaTurno),
                horaDesde: "09:00",
                horaHasta: "12:00",
            });

        const turnoRes = await request(app)
            .post("/turnos")
            .set("Authorization", `Bearer ${token}`)
            .send({
                medicoId: medicoRes.body._id,
                servicioId: servicioRes.body._id,
                fechaHora: fechaTurno.toISOString(),
                sede: "Sede Norte",
            });

        expect(turnoRes.status).toBe(201);
        expect(turnoRes.body).toHaveProperty("_id");
        expect(turnoRes.body.medicoId).toBe(medicoRes.body._id);
        expect(turnoRes.body.servicioId).toBe(servicioRes.body._id);
        expect(turnoRes.body.sede).toBe("Sede Norte");
        expect(turnoRes.body.estado).toBe("DISPONIBLE");
        expect(turnoRes.body.costo).toBe(8000);
    });

});