const service = require("../services/servicioService")

const crearServicio = async (req, res, next) => {
    try {
        res.status(201).json(await service.crearServicio(req.body))
    } catch (e) { next(e); }
};

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const getServicioById = async (req, res, next) => {
    try {
        res.json(await service.getServicioById(req.params.id));
    } catch (e) { next(e); }
};

const getServicios = async (req, res, next) => {
    try {
        await delay(1500);
        const { tipo } = req.query
        res.json(await service.getServicioByTipo(tipo));
    } catch (e) { next(e); }
}

const update = async (req, res, next) => {
    try {
        res.json(await service.update(req.params.id, req.body));
    } catch (e) { next(e); }
};

const updateEstado = async (req, res, next) => {
    try {
        res.json(await service.updateEstado(req.params.id, req.body.activo));
    } catch (e) { next(e); }
};

module.exports = {crearServicio, getServicios, getServicioById, update, updateEstado };