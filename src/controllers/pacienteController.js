const service = require("../services/pacienteService");

const getPacientes = async (req, res, next) => {
    try {
        res.json(await service.getPacientes());
    } catch (e) {
        next(e);
    }
};

const getPacienteById = async (req, res, next) => {
    try {
        res.json(await service.getPacienteById(req.params.id));
    } catch (e) {
        next(e);
    }
};

const createPaciente = async (req, res, next) => {
    try {
        res.status(201).json(await service.createPaciente(req.body));
    } catch (e) {
        next(e);
    }
};

const updatePaciente = async (req, res, next) => {
    try {
        res.json(await service.updatePaciente(req.params.id, req.body));
    } catch (e) {
        next(e);
    }
};

const deletePaciente = async (req, res, next) => {
    try {
        await service.deletePaciente(req.params.id);
        res.json({ message: "Paciente eliminado" });
    } catch (e) {
        next(e);
    }
};

module.exports = {
    getPacientes,
    getPacienteById,
    createPaciente,
    updatePaciente,
    deletePaciente,
};