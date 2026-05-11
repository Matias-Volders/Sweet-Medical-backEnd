const { Turno, EstadoTurno } = require("../../src/models/Turno");
const { Servicio, TipoServicio } = require("../../src/models/Servicio");
const { Plan } = require("../../src/models/ObraSocial");
const { calcularCostoConCobertura } = require("../../src/utils/turnoUtils");

// ─── Turno ───────────────────────────────────────────────────────────────────
describe("Turno - esCancelable()", () => {
    const fechaFutura = (horas) => {
        const d = new Date();
        d.setHours(d.getHours() + horas);
        return d;
    };

    it("es cancelable si el estado es RESERVADO y falta más de 1 hora", () => {
        const turno = new Turno({ medicoId: "m1", fechaHora: fechaFutura(3), estado: EstadoTurno.RESERVADO });
        expect(turno.esCancelable()).toBe(true);
    });

    it("es cancelable si el estado es CONFIRMADO y falta más de 1 hora", () => {
        const turno = new Turno({ medicoId: "m1", fechaHora: fechaFutura(3), estado: EstadoTurno.CONFIRMADO });
        expect(turno.esCancelable()).toBe(true);
    });

    it("NO es cancelable si falta menos de 1 hora", () => {
        const turno = new Turno({ medicoId: "m1", fechaHora: fechaFutura(0.5), estado: EstadoTurno.RESERVADO });
        expect(turno.esCancelable()).toBe(false);
    });

    it("NO es cancelable si ya está CANCELADO", () => {
        const turno = new Turno({ medicoId: "m1", fechaHora: fechaFutura(3), estado: EstadoTurno.CANCELADO });
        expect(turno.esCancelable()).toBe(false);
    });

    it("NO es cancelable si ya está REALIZADO", () => {
        const turno = new Turno({ medicoId: "m1", fechaHora: fechaFutura(3), estado: EstadoTurno.REALIZADO });
        expect(turno.esCancelable()).toBe(false);
    });
});

describe("Turno - estaDisponible()", () => {
    it("está disponible si el estado es DISPONIBLE y no tiene paciente", () => {
        const turno = new Turno({ medicoId: "m1", fechaHora: new Date(), estado: EstadoTurno.DISPONIBLE, pacienteId: null });
        expect(turno.estaDisponible()).toBe(true);
    });

    it("NO está disponible si tiene paciente asignado", () => {
        const turno = new Turno({ medicoId: "m1", fechaHora: new Date(), estado: EstadoTurno.DISPONIBLE, pacienteId: "p1" });
        expect(turno.estaDisponible()).toBe(false);
    });

    it("NO está disponible si el estado es RESERVADO", () => {
        const turno = new Turno({ medicoId: "m1", fechaHora: new Date(), estado: EstadoTurno.RESERVADO });
        expect(turno.estaDisponible()).toBe(false);
    });
});

// ─── Servicio ────────────────────────────────────────────────────────────────
describe("Servicio - constructor", () => {
    it("inicializa con valores por defecto", () => {
        const s = new Servicio({ nombre: "Cardiología", tipo: TipoServicio.ESPECIALIDAD });
        expect(s.duracionMinutos).toBe(30);
        expect(s.precioBase).toBe(0);
        expect(s.activo).toBe(true);
    });

    it("acepta valores personalizados", () => {
        const s = new Servicio({ nombre: "ECG", tipo: TipoServicio.PRACTICA, duracionMinutos: 15, precioBase: 5000 });
        expect(s.duracionMinutos).toBe(15);
        expect(s.precioBase).toBe(5000);
    });
});

// ─── Plan - getCoberturaParaServicio ─────────────────────────────────────────
describe("Plan - getCoberturaParaServicio()", () => {
    const plan = new Plan({
        id: "plan-1",
        nombre: "Plan Básico",
        coberturas: [
            { servicioId: "serv-1", porcentajeCubierto: 80 },
            { servicioId: "serv-2", porcentajeCubierto: 100 },
        ],
    });

    it("devuelve la cobertura para un servicio cubierto", () => {
        const cob = plan.getCoberturaParaServicio("serv-1");
        expect(cob.porcentajeCubierto).toBe(80);
    });

    it("devuelve null para un servicio no cubierto", () => {
        const cob = plan.getCoberturaParaServicio("serv-99");
        expect(cob).toBeNull();
    });
});

// ─── calcularCostoConCobertura ────────────────────────────────────────────────
describe("calcularCostoConCobertura()", () => {
    it("cobertura 100% → costo 0 y estado CUBIERTO", () => {
        const { costoFinal, cobertura } = calcularCostoConCobertura(1000, 100);
        expect(costoFinal).toBe(0);
        expect(cobertura).toBe("CUBIERTO");
    });

    it("cobertura 0% → costo total y estado NO_CUBIERTO", () => {
        const { costoFinal, cobertura } = calcularCostoConCobertura(1000, 0);
        expect(costoFinal).toBe(1000);
        expect(cobertura).toBe("NO_CUBIERTO");
    });

    it("cobertura 80% → costo 20% del precio base y PARCIALMENTE_CUBIERTO", () => {
        const { costoFinal, cobertura } = calcularCostoConCobertura(1000, 80);
        expect(costoFinal).toBe(200);
        expect(cobertura).toBe("PARCIALMENTE_CUBIERTO");
    });

    it("sin cobertura (null) → costo total y NO_CUBIERTO", () => {
        const { costoFinal, cobertura } = calcularCostoConCobertura(1500, null);
        expect(costoFinal).toBe(1500);
        expect(cobertura).toBe("NO_CUBIERTO");
    });

    it("redondea correctamente a 2 decimales", () => {
        const { costoFinal } = calcularCostoConCobertura(100, 33);
        expect(costoFinal).toBe(67);
    });
});
