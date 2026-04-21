const repo = require("../repositories/disponibilidadRepository");
const { normalizarDia, DIAS_SEMANA } = require("../utils/dateUtils");
const { horaAMinutos } = require("../utils/timeUtils");


const getDisponibilidades = () => repo.getAll();

const getDisponibilidadById = (id) => {
    const disponibilidad = repo.getById(id);

    if (!disponibilidad) {
        throw new Error("Disponibilidad no encontrada");
    }

    return disponibilidad;
};

const createDisponibilidad = (disp) => {  //creamos la disponibilidad
    if (disp.medicoId === undefined || disp.medicoId === null || disp.medicoId === "") {
        throw new Error("El medicoId es obligatorio"); //primera validacion
    }

    const diaNormalizado = normalizarDia(disp.diaSemana); //llamamos a normalizar dia

    if (!DIAS_SEMANA.includes(diaNormalizado)) {
        throw new Error("Dia de semana inválido");
    }

    const desde = horaAMinutos(disp.horaDesde); //obtenemos la hora
    const hasta = horaAMinutos(disp.horaHasta);

    if (desde >= hasta) {  //una validacion mas para que tenga sentido los horarios
        throw new Error("horaDesde debe ser menor que horaHasta");
    }

    const solapada = repo.getAll().some((existente) => {   //validacion para que no haya disponibilidades superpuestas
        return (
            String(existente.medicoId) === String(disp.medicoId) &&
            normalizarDia(existente.diaSemana) === diaNormalizado &&
            desde < horaAMinutos(existente.horaHasta) &&
            horaAMinutos(existente.horaDesde) < hasta
        );
    });

    if (solapada) {  //notificamos en caso de que exista
        throw new Error("Ya existe una disponibilidad superpuesta para ese médico");
    }

    disp.diaSemana = diaNormalizado;

    return repo.create(disp);  //mandamos a creear despues de chequear
};

const deleteDisponibilidad = (id) => {  // chequeamos que exista y luego mandamos a borrar
    const disp = repo.getById(id);

    if (!disp) {
        throw new Error("Disponibilidad no encontrada");
    }

    repo.remove(id);
};

const updateDisponibilidad = (id, data) => {
    const disp = repo.getById(id);

    if (!disp){
        throw new Error("Disponibilidad no encontrada");
    }

    const diaNormalizado = normalizarDia(disp.diaSemana);

    if (!DIAS_SEMANA.includes(diaNormalizado)) {
        throw new Error("Dia de semana inválido");
    }

    const desde = horaAMinutos(data.horaDesde ?? disp.horaDesde);
    const hasta = horaAMinutos(data.horaHasta ?? disp.horaHasta);

    if (desde >= hasta) {  //una validacion mas para que tenga sentido los horarios
        throw new Error("horaDesde debe ser menor que horaHasta");
    }

    disp.diaSemana = diaNormalizado;

    return repo.update(id, data);
};

module.exports = {  //exportamos para que los demas modulos puedan usarnos
    getDisponibilidades,
    getDisponibilidadById,
    createDisponibilidad,
    deleteDisponibilidad,
    updateDisponibilidad
};