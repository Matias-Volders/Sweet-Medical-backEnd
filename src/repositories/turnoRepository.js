const TurnoSchema = require("../db/schemas/TurnoSchema");
const ServicioSchema = require("../db/schemas/ServicioSchema");

const getAll = () => TurnoSchema.find();

const getById = (id) => TurnoSchema.findById(id);

const getByMedico = (medicoId) =>
    TurnoSchema.find({ medicoId }).sort({ fechaHora: 1 });

const _populateHistorial = (query) =>
    query
        .populate("medicoId",   "nombre matricula")
        .populate("servicioId", "nombre tipo duracionMinutos precioBase")
        .sort({ fechaHora: -1 });

const getByPaciente = (pacienteId) =>
    _populateHistorial(TurnoSchema.find({ pacienteId }));

const getByPacienteAndMedico = (pacienteId, medicoId) =>
    _populateHistorial(TurnoSchema.find({ pacienteId, medicoId }));

const buscar = async ({ filtros = {}, paginacion = {}, orden = {} }) => {
    const query = {};

    if (filtros.medicoId) query.medicoId = filtros.medicoId;
    if (filtros.sede)     query.sede     = new RegExp(filtros.sede, "i");
    if (filtros.estado)   query.estado   = filtros.estado;
    if (filtros.pacienteId) query.pacienteId = filtros.pacienteId;

    if (filtros.fechaDesde || filtros.fechaHasta || filtros.fechaHoraDesde || filtros.fechaHoraHasta) {
        query.fechaHora = {};
        const desde = filtros.fechaDesde || filtros.fechaHoraDesde;
        const hasta = filtros.fechaHasta || filtros.fechaHoraHasta;
        if (desde) query.fechaHora.$gte = new Date(desde);
        if (hasta) query.fechaHora.$lte = new Date(hasta);
    }

    // Si se filtra por servicio, tipo de servicio o nombre de servicio, resolvemos IDs antes de paginar.
    if (filtros.servicioId || filtros.tipoServicio || filtros.nombreServicio) {
        const servicioQuery = {};

        if (filtros.servicioId) servicioQuery._id = filtros.servicioId;
        if (filtros.tipoServicio) servicioQuery.tipo = filtros.tipoServicio;
        if (filtros.nombreServicio) {
            servicioQuery.nombre = new RegExp(filtros.nombreServicio, "i");
        }

        const servicios = await ServicioSchema.find(servicioQuery).select("_id");
        const ids = servicios.map((s) => s._id);

        if (ids.length === 0) {
            return { resultados: [], total: 0, page: 1, totalPages: 0, limit: parseInt(paginacion.limit) || 10 };
        }

        query.servicioId = { $in: ids };
    }

    const page  = Math.max(1, parseInt(paginacion.page) || 1);
    const limit = Math.min(100, parseInt(paginacion.limit) || 10);
    const skip  = (page - 1) * limit;

    const camposOrdenPermitidos = ["fechaHora", "costo"];
    const sortField = camposOrdenPermitidos.includes(orden.campo) ? orden.campo : "fechaHora";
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
    getAll,
    getById,
    getByMedico,
    getByPaciente,
    getByPacienteAndMedico,
    buscar,
    create,
    update,
    updateEstado,
    setPropuestaCambio,
    remove,
};
