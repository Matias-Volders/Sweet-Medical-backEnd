const { ObraSocialModel, PlanModel } = require("../db/schemas/ObraSocialSchema");

// ─── ObraSocial ───────────────────────────────────────────────────────────────

const getAllObrasSociales = () => ObraSocialModel.find();

const getObraSocialById = (id) => ObraSocialModel.findById(id);

const createObraSocial = (data) => ObraSocialModel.create(data);

// ─── Plan ─────────────────────────────────────────────────────────────────────

const getPlanById = (id) => PlanModel.findById(id);

const getPlanesByObraSocial = (obraSocialId) => PlanModel.find({ obraSocialId });

const createPlan = (data) => PlanModel.create(data);

const updatePlan = (id, data) => PlanModel.findByIdAndUpdate(id, data, { new: true });

module.exports = {
    getAllObrasSociales,
    getObraSocialById,
    createObraSocial,
    getPlanById,
    getPlanesByObraSocial,
    createPlan,
    updatePlan,
};