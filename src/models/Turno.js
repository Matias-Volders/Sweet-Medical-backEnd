const EstadoTurno = {
    DISPONIBLE: "DISPONIBLE",
    RESERVADO: "RESERVADO",
    CONFIRMADO: "CONFIRMADO",
    CANCELADO: "CANCELADO",
    REALIZADO: "REALIZADO",
};

class Turno {
    constructor(id, medicoId, pacienteId, fechaHora, sede, servicio) {
        this.id = id;
        this.medicoId = medicoId;
        this.pacienteId = pacienteId;
        this.fechaHora = fechaHora;
        this.sede = sede;
        this.servicioId = servicio
        this.estado = EstadoTurno.RESERVADO;
        this.historialEstados = [];
        this.costo = 0;
    }
}

module.exports = Turno;