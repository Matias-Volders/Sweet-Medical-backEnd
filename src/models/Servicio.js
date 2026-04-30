const TipoServicio = {
    ESPECIALIDAD: "ESPECIALIDAD",
    PRACTICA: "PRACTICA",
};
//creada para agrupar las clases especialidad y practica ya que tienen los mismos atributos,con el tipo las diferenciamos
class Servicio {
    constructor({id, nombre, tipo, // TipoServicio.ESPECIALIDAD | TipoServicio.PRACTICA
        duracionMinutos = 30, precioBase = 0, activo = true,
    } = {}) {
        this.id = id;
        this.nombre = nombre;
        this.tipo = tipo;
        this.duracionMinutos = duracionMinutos;
        this.precioBase = precioBase;
        this.activo = activo;
    }
}

module.exports = { Servicio, TipoServicio };
