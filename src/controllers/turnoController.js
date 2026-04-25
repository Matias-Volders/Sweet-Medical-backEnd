const service = require("../services/turnoService"); //para usar la logica

const getTurnos = (req, res) => {  //llamo al services y obtengo la respuesta
    res.json(service.getTurnos());  //la repuesta va en un json
};

const getTurnoById = (req, res, next) => {
    try {
        const turno = service.getTurnoById(req.params.id);
        res.json(turno);
    } catch (error) {
        next(error);
    }
};

const getTurnoByMedico = (req, res) => {
    try {
        const turno = service.getTurnoByMedico(req.params.id);
        res.json(turno);
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
};

const createTurno = (req, res, next) => {   //usamos try and cath para manejar errores y que no se rompa el server
    try {
        const result = service.createTurno(req.body); //llamo al services y responde con codigos
        res.status(201).json(result);
    } catch (error) {
        next(error);
    }
};

const updateTurno = (req, res, next) => {
    try {
        const result = service.updateTurno(req.params.id, req.body)
        res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};

const cancelarTurno = (req, res, next) => { //cancelamos los turnos
    try {
        service.cancelarTurno(req.params.id);
        res.json({ message: "Turno cancelado" });
    } catch (error) {
        next(error);
    }
};

module.exports = { getTurnos, getTurnoById, getTurnoByMedico, createTurno, updateTurno, cancelarTurno };
