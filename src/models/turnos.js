class Turno {
    constructor(id, medicoId, pacienteId, fechaHora) {
        this.id = id;
        this.medicoId = medicoId;
        this.pacienteId = pacienteId;
        this.fechaHora = fechaHora;
        this.estado = "pendiente";
    }
}

module.exports = Turno;