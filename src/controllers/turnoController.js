const service = require("../services/turnoService"); //para usar la logica
const Turno = require("../models/turno"); //para creae objetos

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

const createTurno = (req, res) => {   //usamos try and cath para manejar errores y que no se rompa el server
    try {
        const { medicoId, pacienteId, fechaHora } = req.body; //leeo datos del cliente

        const turno = new Turno(  //creo el objeto turno con id unico y sus demas datos
            Date.now().toString(),
            medicoId,
            pacienteId,
            fechaHora
        );

        const result = service.createTurno(turno); //llamo al services y responde con codigos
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
        res.status(400).json({ error: error.message });
    }
};

const replaceTurno = (req, res) => {
    try {
        const result = service.replaceTurno(req.params.id, req.body)
        res.status(200).json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const deleteTurno = (req, res) => { //elimino los turnos
    try {
        service.deleteTurno(req.params.id);
        res.json({ message: "Turno eliminado" });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

module.exports = { getTurnos, getTurnoById, createTurno, updateTurno, replaceTurno, deleteTurno };