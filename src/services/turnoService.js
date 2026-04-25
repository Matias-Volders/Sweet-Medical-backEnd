const repo = require("../repositories/turnoRepository");
const disponibilidadRepo = require("../repositories/disponibilidadRepository");
const { validarDisponibilidad } = require("../utils/turnoUtils");
const Turno = require("../models/turno"); //para crear objetos
const {BadRequestError, NotFoundError, UnprocessableEntityError} = require("../errors/AppError");

const getDisponibilidades = () => disponibilidadRepo.getAll(); ///obtengo las disponibilidades

const getTurnos = () => repo.getAll(); //obtengo los turnos

const getTurnoById = (id) => { //obtengo por id
    const turno = repo.getById(id);

    if (!turno) {
        throw new NotFoundError("Turno no encontrado");
    }

    return turno;
};

const getTurnoByMedico = (id) => {
    const turno = repo.getByMedico(id);

    if (!turno) {
        throw new Error("Turno no encontrado");
    }

    return turno;
}

const createTurno = (data) => {  //empiezo a validar que los campos esten bien
    const turno = new Turno(  //creo el objeto turno con id unico y sus demas datos
        Date.now().toString(),
        data.medicoId,
        data.pacienteId,
        data.fechaHora
    );

    validarDisponibilidad(
        turno.medicoId,
        turno.pacienteId,
        turno.fechaHora,
        getDisponibilidades(),
        getTurnos()
    );

    return repo.create(turno); //si hay disponibilidad y no hay turno se crea el turno
};

const updateTurno = (id, data) => { // se busca el turno, y si existe, lo modifica

    const turno = repo.getById(id);

    if (!turno){
        throw new NotFoundError("Turno no encontrado");
    }

    validarDisponibilidad(
        data.medicoId ?? turno.medicoId, // si no viene usa lo que tiene
        data.pacienteId ?? turno.pacienteId,
        data.fechaHora ?? turno.fechaHora,
        getDisponibilidades(),
        getTurnos(),
        id
    );

    return repo.update(id, data);
};

const cancelarTurno = (id) => { //se busca el turno y si existe se borra
    const turno = repo.getById(id);

    if (!turno) {
        throw new NotFoundError("Turno no encontrado");
    }

    const ahora = new Date();
    const fecha = new Date(turno.fechaHora);

    if (isNaN(fecha.getTime())) {
        throw new BadRequestError("La fecha del turno es inválida");
    }

    const diferencia = (fecha - ahora) / (1000 * 60 * 60);

    if (diferencia < 1) {  // se chequea que minimo 1 hora de antelacion a la cancelacion
        throw new UnprocessableEntityError("No se puede cancelar con menos de 1 hora");
    }

    repo.cancel(id);
};

module.exports = { getTurnos, getTurnoById, getTurnoByMedico, createTurno, updateTurno, cancelarTurno };