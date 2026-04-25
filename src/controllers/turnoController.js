const service = require("../services/turnoService"); //para usar la logica

const getTurnos = (req, res) => {  //llamo al services y obtengo la respuesta
    res.json(service.getTurnos());  //la repuesta va en un json
};

const getTurnoById = (req, res) => {
    try {
        const turno = service.getTurnoById(req.params.id);
        res.json(turno);
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
};

const getTurnoByMedico = (req, res) => {
    try {
        const turno = service.getTurnoByMedico(req.params.id);
        res.json(turno);
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
}

const createTurno = (req, res) => {   //usamos try and cath para manejar errores y que no se rompa el server
    try {
        const result = service.createTurno(req.body); //llamo al services y responde con codigos
        res.status(201).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const updateTurno = (req, res) => {
    try {
        const result = service.updateTurno(req.params.id, req.body)
        res.status(200).json(result);
    } catch (error) {
        if (error.message === "Turno no encontrado") {
            return res.status(404).json({ error: error.message });
        }
        res.status(400).json({ error: error.message });
    }
};

const cancelarTurno = (req, res) => { //elimino los turnos
    try {
        service.cancelarTurno(req.params.id);
        res.json({ message: "Turno cancelado" });

    } catch (error) {
        if (error.message === "Turno no encontrado") {
            return res.status(404).json({ error: error.message });
        }
        res.status(400).json({ error: error.message });
    }
};

module.exports = { getTurnos, getTurnoById, getTurnoByMedico, createTurno, updateTurno, cancelarTurno };
