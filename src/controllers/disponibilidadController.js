const service = require("../services/disponibilidadService");
const Disponibilidad = require("../models/disponibilidad");

const getDisponibilidades = (req, res) => { // se obtiene la disponibilidad del services
    res.json(service.getDisponibilidades());
};

const getDisponibilidadById = (req, res) => {
    try {
        const disponibilidad = service.getDisponibilidadById(req.params.id);
        res.json(disponibilidad);
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
};

const createDisponibilidad = (req, res) => { //creamos la disponibilidad usamos try and
    try {
        const { medicoId, diaSemana, horaDesde, horaHasta } = req.body;

        const disp = new Disponibilidad(
            Date.now().toString(), //aca generamos el id
            medicoId,
            diaSemana,
            horaDesde,
            horaHasta
        );

        const result = service.createDisponibilidad(disp);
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
        res.status(400).json({ error: error.message });
    }
};

module.exports = { getDisponibilidades, getDisponibilidadById, createDisponibilidad, deleteDisponibilidad
};