const repo = require("../repositories/obraSocialRepository");
const { BadRequestError, NotFoundError, ConflictError } = require("../errors/AppError");
const { validarObjectId } = require("../utils/mongoUtils");

// ─── ObraSocial ───────────────────────────────────────────────────────────────

const getObrasSociales = () => repo.getAllObrasSociales();

const getObraSocialById = async (id) => {
    validarObjectId(id, "El obraSocialId");
    const obraSocial = await repo.getObraSocialById(id);
    if (!obraSocial) throw new NotFoundError("Obra social no encontrada");
    return obraSocial;
};

const createObraSocial = async (data) => {
    const { nombre } = data;
    if (!nombre) throw new BadRequestError("El nombre es obligatorio");
    return repo.createObraSocial({ nombre });
};

// ─── Plan ─────────────────────────────────────────────────────────────────────

const getPlanById = async (id) => {
    validarObjectId(id, "El planId");
    const plan = await repo.getPlanById(id);
    if (!plan) throw new NotFoundError("Plan no encontrado");
    return plan;
};

const getPlanesByObraSocial = async (obraSocialId) => {
    await getObraSocialById(obraSocialId); // valida que la obra social exista
    return repo.getPlanesByObraSocial(obraSocialId);
};

const createPlan = async (obraSocialId, data) => {
    validarObjectId(obraSocialId, "El obraSocialId");
    const { nombre, coberturas = [] } = data;
    if (!nombre) throw new BadRequestError("El nombre del plan es obligatorio");

    await getObraSocialById(obraSocialId); // valida que exista

    return repo.createPlan({ nombre, obraSocialId, coberturas });
};

const updatePlan = async (planId, data) => {
    validarObjectId(planId, "El planId");
    const plan = await repo.getPlanById(planId);
    if (!plan) throw new NotFoundError("Plan no encontrado");
    return repo.updatePlan(planId, data);
};

module.exports = {
    getObrasSociales,
    getObraSocialById,
    createObraSocial,
    getPlanById,
    getPlanesByObraSocial,
    createPlan,
    updatePlan,
};