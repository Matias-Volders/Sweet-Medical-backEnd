const TurnoSchema = require("../db/schemas/TurnoSchema");

const getAll = () => TurnoSchema.find();

const getById = (id) => TurnoSchema.findById(id);

const getByMedico = (medicoId) =>
    TurnoSchema.find({ medicoId }).sort({ fechaHora: 1 });

const getByPaciente = (pacienteId) =>
    TurnoSchema.find({ pacienteId }).sort({ fechaHora: -1 });

const buscar = async ({ filtros = {}, paginacion = {}, orden = {} }) => {
    const query = {};

    if (filtros.medicoId)   query.medicoId   = filtros.medicoId;
    if (filtros.servicioId) query.servicioId = filtros.servicioId;
    if (filtros.sede)       query.sede       = new RegExp(filtros.sede, "i");
    if (filtros.estado)     query.estado     = filtros.estado;

    if (filtros.fechaDesde || filtros.fechaHasta) {
        query.fechaHora = {};
        if (filtros.fechaDesde) query.fechaHora.$gte = new Date(filtros.fechaDesde);
        if (filtros.fechaHasta) query.fechaHora.$lte = new Date(filtros.fechaHasta);
    }

    const page  = Math.max(1, parseInt(paginacion.page)  || 1);
    const limit = Math.min(100, parseInt(paginacion.limit) || 10);
    const skip  = (page - 1) * limit;

    const sortField = orden.campo || "fechaHora";
    const sortDir   = orden.direccion === "desc" ? -1 : 1;

    const [resultados, total] = await Promise.all([
        TurnoSchema.find(query)
            .populate("medicoId", "nombre matricula")
            .populate("servicioId", "nombre tipo duracionMinutos precioBase")
            .sort({ [sortField]: sortDir })
            .skip(skip)
            .limit(limit),
        TurnoSchema.countDocuments(query),
    ]);

    return { resultados, total, page, totalPages: Math.ceil(total / limit), limit };
};

const create = (data) => TurnoSchema.create(data);

const update = (id, data) =>
    TurnoSchema.findByIdAndUpdate(id, data, { new: true });

const updateEstado = (id, estado, motivo = null, canceladoPor = null) => {
    const updateData = {
        estado,
        $push: { historialEstados: { estado, fecha: new Date(), motivo } },
    };
    if (motivo)       updateData.motivoCancelacion = motivo;
    if (canceladoPor) updateData.canceladoPor      = canceladoPor;
    return TurnoSchema.findByIdAndUpdate(id, updateData, { new: true });
};

const setPropuestaCambio = (id, propuesta) =>
    TurnoSchema.findByIdAndUpdate(id, { propuestaCambio: propuesta }, { new: true });

const remove = (id) => TurnoSchema.findByIdAndDelete(id);

module.exports = {
    getAll, getById, getByMedico, getByPaciente, buscar, create, update, updateEstado, setPropuestaCambio, remove,
};
