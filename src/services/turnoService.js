const repo = require("../../../../sweet-medical/src/repositories/turnoRepository");
const disponibilidadRepo = require("../../../../sweet-medical/src/repositories/disponibilidadRepository");

const DIAS_SEMANA = [
    "domingo",
    "lunes",
    "martes",
    "miercoles",
    "jueves",
    "viernes",
    "sabado"
];

const normalizarDia = (dia) => {
    const limpio = dia.trim().toLowerCase();

    if (limpio === "miércoles") return "miercoles";
    if (limpio === "sábado") return "sabado";

    return limpio;
};

const horaAMinutos = (hora) => {
    if (!/^\d{2}:\d{2}$/.test(hora)) {
        throw new Error("La hora debe tener formato HH:MM");
    }

    const [horas, minutos] = hora.split(":").map(Number);

    if (horas < 0 || horas > 23 || minutos < 0 || minutos > 59) {
        throw new Error("Hora inválida");
    }

    return horas * 60 + minutos;
};

const getDisponibilidades = () => disponibilidadRepo.getAll(); ///obtengo las disponibilidades

const getTurnos = () => repo.getAll(); //obtengo los turnos

/*const getTurnoById = (id) => { //obtengo por id
    const turno = repo.getById(id);

    if (!turno) {
        throw new Error("Turno no encontrado");
    }

    return turno;
};*/

const createTurno = (turno) => {  //empiezo a validar que los campos esten bien
    if (turno.medicoId === undefined || turno.medicoId === null || turno.medicoId === "") {
        throw new Error("El medicoId es obligatorio");
    }

    if (turno.pacienteId === undefined || turno.pacienteId === null || turno.pacienteId === "") {
        throw new Error("El pacienteId es obligatorio");
    }

    if (!turno.fechaHora) {
        throw new Error("La fechaHora es obligatoria");
    }

    const fecha = new Date(turno.fechaHora);

    if (isNaN(fecha.getTime())) {
        throw new Error("La fechaHora es inválida");
    }

    if (fecha <= new Date()) {
        throw new Error("No se puede reservar un turno en el pasado");
    }

    const diaTurno = DIAS_SEMANA[fecha.getDay()];
    const horaTurno = fecha.getHours() * 60 + fecha.getMinutes();

    const disponibilidadValida = getDisponibilidades().some((disp) => { // chequeo que los datos que tengo puedan caber en una disponibilidad existente
        return (
            String(disp.medicoId) === String(turno.medicoId) &&
            normalizarDia(disp.diaSemana) === diaTurno &&
            horaTurno >= horaAMinutos(disp.horaDesde) &&
            horaTurno <= horaAMinutos(disp.horaHasta)
        );
    });

    if (!disponibilidadValida) {
        throw new Error("El médico no tiene disponibilidad para ese día y horario");
    }

    const turnoExistente = getTurnos().some((existente) => { //chequeo que no alla un turno igual ya creado
        return (
            String(existente.medicoId) === String(turno.medicoId) &&
            new Date(existente.fechaHora).getTime() === fecha.getTime()
        );
    });

    if (turnoExistente) {
        throw new Error("Ya existe un turno reservado para ese médico en ese horario");
    }

    return repo.create(turno); //si hay disponibilidad y no hay turno se crea el turno
};

const deleteTurno = (id) => { //se busca el turno y si existe se borra
    const turno = repo.getById(id);

    if (!turno) {
        throw new Error("Turno no encontrado");
    }

    const ahora = new Date();
    const fecha = new Date(turno.fechaHora);

    if (isNaN(fecha.getTime())) {
        throw new Error("La fecha del turno es inválida");
    }

    const diferencia = (fecha - ahora) / (1000 * 60 * 60);

    if (diferencia < 1) {  // se chequea que minimo 1 hora de antelacion a la cancelacion
        throw new Error("No se puede cancelar con menos de 1 hora");
    }

    repo.remove(id);
};

module.exports = { getTurnos, createTurno, deleteTurno }; //agregar el get by id