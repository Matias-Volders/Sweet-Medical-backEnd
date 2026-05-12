const servicioRepo = require("../repositories/servicioRepository")
const { BadRequestError, NotFoundError, ConflictError} = require("../errors/AppError")
const { validarTipoServicio, validarNombreServicio } = require("../utils/validacionesUtils")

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
    validarTipoServicio(tipo);
    await validarNombreServicio(nombre);
    return servicioRepo.create(data);
}

const update = async (id, data) => {
    const servicio = await servicioRepo.getById(id);
    if (!servicio) throw new NotFoundError("Servicio no encontrado");
    const tipo = data.tipo || servicio.tipo;
    validarTipoServicio(tipo);
    if (data.nombre && data.nombre !== servicio.nombre){
        await validarNombreServicio(data.nombre);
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