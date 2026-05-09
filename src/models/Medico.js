class Medico {
    constructor(id, usuario, matricula, nombre, servicios = [], sedes = [], disponibilidades = []) {
        this.id = id;
        this.usuario = usuario;
        this.matricula = matricula;
        this.nombre = nombre;
        this.servicios = servicios;
        this.sedes = sedes;
        this.disponibilidades = disponibilidades;
    }
}

module.exports = Medico;