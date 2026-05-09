const service = require("../services/obraSocialService");

// ─── ObraSocial ───────────────────────────────────────────────────────────────

const getObrasSociales = async (req, res, next) => {
    try {
        res.json(await service.getObrasSociales());
    } catch (e) { next(e); }
};

const getObraSocialById = async (req, res, next) => {
    try {
        res.json(await service.getObraSocialById(req.params.id));
    } catch (e) { next(e); }
};

const createObraSocial = async (req, res, next) => {
    try {
        res.status(201).json(await service.createObraSocial(req.body));
    } catch (e) { next(e); }
};

// ─── Plan ─────────────────────────────────────────────────────────────────────

const getPlanesByObraSocial = async (req, res, next) => {
    try {
        res.json(await service.getPlanesByObraSocial(req.params.id));
    } catch (e) { next(e); }
};

const getPlanById = async (req, res, next) => {
    try {
        res.json(await service.getPlanById(req.params.planId));
    } catch (e) { next(e); }
};

const createPlan = async (req, res, next) => {
    try {
        res.status(201).json(await service.createPlan(req.params.id, req.body));
    } catch (e) { next(e); }
};

const updatePlan = async (req, res, next) => {
    try {
        res.json(await service.updatePlan(req.params.planId, req.body));
    } catch (e) { next(e); }
};

module.exports = {
    getObrasSociales, getObraSocialById, createObraSocial,
    getPlanesByObraSocial, getPlanById, createPlan, updatePlan,
};