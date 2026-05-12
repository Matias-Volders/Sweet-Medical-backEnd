const DiaSemana = {
    LUNES: "LUNES",
    MARTES: "MARTES",
    MIERCOLES: "MIERCOLES",
    JUEVES: "JUEVES",
    VIERNES: "VIERNES",
    SABADO: "SABADO",
    DOMINGO: "DOMINGO",
};

class DisponibilidadHoraria {
    constructor(id, medicoId, diaSemana, horaDesde, horaHasta, servicioId) {
        this.id = id;
        this.medicoId = medicoId;
        this.diaSemana = diaSemana;
        this.horaDesde = horaDesde;
        this.horaHasta = horaHasta;
        this.servicioId = servicioId;
    }
}

module.exports = DisponibilidadHoraria;