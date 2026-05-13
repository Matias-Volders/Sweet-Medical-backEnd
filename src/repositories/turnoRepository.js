const TurnoSchema = require("../db/schemas/TurnoSchema");

const getAll = () => TurnoSchema.find();

const getById = (id) => TurnoSchema.findById(id);

const getByMedico = (medicoId) =>
    TurnoSchema.find({ medicoId }).sort({ fechaHora: 1 });

const getByPaciente = (pacienteId) =>
    TurnoSchema.find({ pacienteId })
        .populate("medicoId",   "nombre matricula")
        .populate("servicioId", "nombre tipo duracionMinutos precioBase")
        .sort({ fechaHora: -1 });

const buscar = async ({ filtros = {}, paginacion = {}, orden = {} }) => {
    const query = {};

    if (filtros.medicoId)   query.medicoId   = filtros.medicoId;
    if (filtros.servicioId) query.servicioId = filtros.servicioId;
    if (filtros.sede)       query.sede       = new RegExp(filtros.sede, "i");
    if (filtros.estado)     query.estado     = filtros.estado;
    if (filtros.pacienteId) query.pacienteId = filtros.pacienteId;

    if (filtros.fechaDesde || filtros.fechaHasta || filtros.fechaHoraDesde || filtros.fechaHoraHasta) {
        query.fechaHora = {};
        const desde = filtros.fechaDesde || filtros.fechaHoraDesde;
        const hasta  = filtros.fechaHasta || filtros.fechaHoraHasta;
        if (desde) query.fechaHora.$gte = new Date(desde);
        if (hasta) query.fechaHora.$lte = new Date(hasta);
    }

    const page  = Math.max(1, parseInt(paginacion.page)  || 1);
    const limit = Math.min(100, parseInt(paginacion.limit) || 10);
    const skip  = (page - 1) * limit;

    const sortField = orden.campo || "fechaHora";
    const sortDir   = orden.direccion === "desc" ? -1 : 1;

    // Si se filtra por tipo o nombre de servicio, necesitamos hacer lookup en Servicio
    const usaFiltroServicio = filtros.tipoServicio || filtros.nombreServicio;

    let queryBuilder = TurnoSchema.find(query)
        .populate("medicoId", "nombre matricula")
        .populate("servicioId", "nombre tipo duracionMinutos precioBase");

    let [resultados, total] = await Promise.all([
        queryBuilder.sort({ [sortField]: sortDir }).skip(skip).limit(limit),
        TurnoSchema.countDocuments(query),
    ]);

    if (usaFiltroServicio) {
        resultados = resultados.filter((t) => {
            const srv = t.servicioId;
            if (!srv) return false;
            if (filtros.tipoServicio && srv.tipo !== filtros.tipoServicio) return false;
            if (filtros.nombreServicio &&
                !srv.nombre.toLowerCase().includes(filtros.nombreServicio.toLowerCase())) return false;
            return true;
        });
        total = resultados.length;
    }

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