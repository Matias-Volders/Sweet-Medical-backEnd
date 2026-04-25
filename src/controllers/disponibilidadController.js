const service = require("../services/disponibilidadService");

const getDisponibilidades = (req, res) => { // se obtiene la disponibilidad del services
    res.json(service.getDisponibilidades());
};

const getDisponibilidadById = (req, res) => {
    try {
        const disponibilidad = service.getDisponibilidadById(req.params.id);
        res.json(disponibilidad);
    } catch (error) {
        if (error.message === "Disponibilidad no encontrada") {
            return res.status(404).json({ error: error.message });
        }
        res.status(400).json({ error: error.message });
    }
};

const getDisponibilidadByMedico = (req, res) => {
    try {
        const disponibilidad = service.getDisponibilidadByMedico(req.params.id);
        res.json(disponibilidad);
    } catch (error) {
        if (error.message === "Disponibilidad no encontrada") {
            return res.status(404).json({ error: error.message });
        }
        res.status(400).json({ error: error.message });
    }
}

const createDisponibilidad = (req, res) => { //creamos la disponibilidad usamos try and
    try {
        const result = service.createDisponibilidad(req.body);
        res.status(201).json(result);

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const deleteDisponibilidad = (req, res) => {
    try {
        service.deleteDisponibilidad(req.params.id);
        res.json({ message: "Disponibilidad eliminada" });

    } catch (error) {
        if (error.message === "Disponibilidad no encontrada") {
            return res.status(404).json({ error: error.message });
        }
        res.status(400).json({ error: error.message });
    }
};

const updateDisponibilidad = (req, res) => {
    try {
        const result = service.updateDisponibilidad(req.params.id, req.body);
        res.status(200).json(result);
    } catch (error) {
        if (error.message === "Disponibilidad no encontrada") {
            return res.status(404).json({ error: error.message });
        }
        res.status(400).json({ error: error.message });
    }
};

module.exports = { getDisponibilidades, getDisponibilidadById, getDisponibilidadByMedico,createDisponibilidad, deleteDisponibilidad, updateDisponibilidad };