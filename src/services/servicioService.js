const servicioRepo = require("../repositories/servicioRepository");
const { BadRequestError, NotFoundError, ConflictError} = require("../errors/AppError");
const { validarTipoServicio, validarNombreServicio } = require("../utils/validacionesUtils");

const getServicios = () => servicioRepo.getAll();

const getServicioByTipo = async (tipo) => {
    if (tipo) validarTipoServicio(tipo);
    return servicioRepo.getByTipo(tipo);
}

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

const turnoRepo = require("../repositories/turnoRepository");

const updateEstado = async (id, activo) => {
    const servicio = await servicioRepo.getById(id);
    if (!servicio) throw new NotFoundError("Servicio no encontrado");

    if (activo === false || activo === "false") {
        const ahora = new Date();
        const { resultados: turnosFuturos } = await turnoRepo.buscar({
            filtros: {
                servicioId: id,
                fechaHoraDesde: ahora,
            },
        });
        const activos = turnosFuturos.filter((t) =>
            ["DISPONIBLE", "RESERVADO", "CONFIRMADO"].includes(t.estado)
        );
        if (activos.length > 0) {
            throw new ConflictError(
                `No se puede desactivar el servicio: tiene ${activos.length} turno(s) futuro(s) activo(s)`
            );
        }
    }

    return servicioRepo.updateEstado(id, activo);
};

module.exports = {
    getServicios, getServicioByTipo, getServicioById, crearServicio, update, updateEstado
};