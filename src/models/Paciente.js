class Paciente {
    constructor({id, nombre, dni, usuario, obraSocialId = null, planId = null,
    } = {}) {
        this.id = id;
        this.nombre = nombre;
        this.dni = dni;
        this.usuario = usuario;
        this.obraSocialId = obraSocialId;
        this.planId = planId;
    }
}

module.exports = Paciente;
