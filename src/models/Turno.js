const EstadoTurno = {
    DISPONIBLE: "DISPONIBLE",
    RESERVADO: "RESERVADO",
    CONFIRMADO: "CONFIRMADO",
    CANCELADO: "CANCELADO",
    REALIZADO: "REALIZADO",
};
class Turno {
    constructor(id, medicoId, pacienteId, fechaHora, sede, servicio, estado) {
        // Soporte para constructor con objeto: new Turno({ medicoId, ... })
        if (id !== null && typeof id === "object") {
            const data = id;
            this.id               = data.id;
            this.medicoId         = data.medicoId;
            this.pacienteId       = data.pacienteId ?? null;
            this.fechaHora        = data.fechaHora;
            this.sede             = data.sede;
            this.servicioId       = data.servicioId;
            this.estado           = data.estado ?? EstadoTurno.DISPONIBLE;
            this.historialEstados = data.historialEstados ?? [];
            this.costo            = data.costo ?? 0;
            this.motivoCancelacion = data.motivoCancelacion ?? null;
            this.canceladoPor     = data.canceladoPor ?? null;
            this.propuestaCambio  = data.propuestaCambio ?? null;
        } else {
            // Constructor posicional original
            this.id               = id;
            this.medicoId         = medicoId;
            this.pacienteId       = pacienteId ?? null;
            this.fechaHora        = fechaHora;
            this.sede             = sede;
            this.servicioId       = servicio;
            this.estado           = estado ?? EstadoTurno.RESERVADO;
            this.historialEstados = [];
            this.costo            = 0;
            this.motivoCancelacion = null;
            this.canceladoPor     = null;
            this.propuestaCambio  = null;
        }
    }

    esCancelable() {
        const ahora = new Date();
        const diferenciaMs = this.fechaHora - ahora;
        const diferenciaHoras = diferenciaMs / (1000 * 60 * 60);

        const estadoCancelable =
            this.estado === EstadoTurno.RESERVADO ||
            this.estado === EstadoTurno.CONFIRMADO;

        return estadoCancelable && diferenciaHoras >= 1;
    }

    estaDisponible() {
        return (
            this.estado === EstadoTurno.DISPONIBLE &&
            this.pacienteId == null
        );
    }

}

module.exports = {Turno, EstadoTurno};