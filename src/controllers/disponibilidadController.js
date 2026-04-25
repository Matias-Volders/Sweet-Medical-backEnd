const service = require("../services/disponibilidadService");

const getDisponibilidades = (req, res) => { // se obtiene la disponibilidad del services
    res.json(service.getDisponibilidades());
};

const getDisponibilidadById = (req, res, next) => {
    try {
        const disponibilidad = service.getDisponibilidadById(req.params.id);
        res.json(disponibilidad);
    } catch (error) {
        next(error);
    }
};

const createDisponibilidad = (req, res, next) => { //creamos la disponibilidad usamos try and
    try {
        const result = service.createDisponibilidad(req.body);
        res.status(201).json(result);

    } catch (error) {
        next(error);
    }
};

const deleteDisponibilidad = (req, res, next) => {
    try {
        service.deleteDisponibilidad(req.params.id);
        res.json({ message: "Disponibilidad eliminada" });

    } catch (error) {
        next(error);
    }
};

const updateDisponibilidad = (req, res, next) => {
    try {
        const result = service.updateDisponibilidad(req.params.id, req.body);
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

module.exports = { getDisponibilidades, getDisponibilidadById, createDisponibilidad, deleteDisponibilidad, updateDisponibilidad };