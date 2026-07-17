const service = require("../services/medicoService");

const getMedicos = async (req, res, next) => {
    try {
        const { servicioId } = req.query;
        res.json(await service.getMedicos( { servicioId } ));
    } catch (e) { next(e); }
};

const getMedicoById = async (req, res, next) => {
    try {
        res.json(await service.getMedicoById(req.params.id));
    } catch (e) { next(e); }
};

const createMedico = async (req, res, next) => {
    try {
        res.status(201).json(await service.createMedico(req.body));
    } catch (e) { next(e); }
};

const updateMedico = async (req, res, next) => {
    try {
        res.json(await service.updateMedico(req.params.id, req.body));
    } catch (e) { next(e); }
};

const deleteMedico = async (req, res, next) => {
    try {
        await service.deleteMedico(req.params.id);
        res.status(204).send();
    } catch (e) { next(e); }
};

const agregarServicio = async (req, res, next) => {
    try {
            const medico = await service.agregarServicio(req.params.id, req.body.servicioId) ;
            res.json(medico);
        } catch (e) { next(e); }
}

const removerServicio = async (req, res, next) => {
    try {
        const medico = await service.removerServicio(req.params.id, req.params.servicioId);
        res.status(204).send();
    } catch (e) { next(e); }
}

module.exports = { getMedicos, getMedicoById, createMedico, updateMedico, deleteMedico, agregarServicio, removerServicio };