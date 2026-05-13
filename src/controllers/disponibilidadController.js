const service = require("../services/disponibilidadService");

const getDisponibilidades = async (req, res, next) => {
    try {
        res.json(await service.getDisponibilidades());
    } catch (e) { next(e); }
};

const getDisponibilidadById = async (req, res, next) => {
    try {
        res.json(await service.getDisponibilidadById(req.params.id));
    } catch (e) { next(e); }
};

const getDisponibilidadByMedico = async (req, res, next) => {
    try {
        const { tipoServicio, servicioId } = req.query;
        res.json(await service.getDisponibilidadByMedico(req.params.id, { tipoServicio, servicioId }));
    } catch (e) { next(e); }
};

const createDisponibilidad = async (req, res, next) => {
    try {
        res.status(201).json(await service.createDisponibilidad(req.body));
    } catch (e) { next(e); }
};

const deleteDisponibilidad = async (req, res, next) => {
    try {
        await service.deleteDisponibilidad(req.params.id);
        res.json({ message: "Disponibilidad eliminada" });
    } catch (e) { next(e); }
};

const updateDisponibilidad = async (req, res, next) => {
    try {
        res.json(await service.updateDisponibilidad(req.params.id, req.body));
    } catch (e) { next(e); }
};

module.exports = {
    getDisponibilidades, getDisponibilidadById, getDisponibilidadByMedico, createDisponibilidad, deleteDisponibilidad, updateDisponibilidad,
};