const servicioRepo = require("../repositories/servicioRepository")
const { BadRequestError, NotFoundError, ConflictError} = require("../errors/AppError")

const getServicios = () => servicioRepo.getAll();

const getServicioById = async (id) => {
    const servicio = await servicioRepo.getById(id);
    if (!servicio) throw new NotFoundError("Servicio no encontrado");
    return servicio;
};

const crearServicio = async (data) => {
    const { nombre, tipo, duracionMinutos, precioBase} = data;

    if (!nombre) throw new BadRequestError("El nombre es obligatorio");
    if (!tipo) throw new BadRequestError("El tipo es obligatorio");

    const nombreYTipoExiste = await servicioRepo.getByNombreYTipo(nombre, tipo);
    if (nombreYTipoExiste) throw new ConflictError("Ya existe un servicio con ese nombre y tipo");

    return servicioRepo.create(data);
}

const update = async (id, data) => {
    const servicio = await servicioRepo.getById(id);
    if (!servicio) throw new NotFoundError("Servicio no encontrado");
    const nuevoNombre = data.nombre || servicio.nombre;
    const nuevoTipo = data.tipo || servicio.tipo;

    // Si cambia el nombre o el tipo, verificar que no exista otro servicio
    const servicioExiste = await servicioRepo.getByNombreYTipo(nuevoNombre, nuevoTipo);
    if (servicioExiste && servicioExiste._id.toString() !== id) {
        throw new ConflictError("Ya existe un servicio con ese nombre y tipo");
    }

    return servicioRepo.update(id, data);
};

const updateEstado = async (id, activo) => {
    const servicio = await servicioRepo.getById(id);
    if (!servicio) throw new NotFoundError("Servicio no encontrado");
    return servicioRepo.updateEstado(id, activo);
};

module.exports = {
    getServicios, getServicioById, crearServicio, update, updateEstado
};