const repo = require("../repositories/disponibilidadRepository");
const { normalizarDia, DIAS_SEMANA } = require("../utils/dateUtils");
const { horaAMinutos } = require("../utils/timeUtils");
const Disponibilidad = require("../models/disponibilidad");
const {BadRequestError, NotFoundError, ConflictError} = require("../errors/AppError");

const getDisponibilidades = () => repo.getAll();

const getDisponibilidadById = (id) => {
    const disponibilidad = repo.getById(id);

    if (!disponibilidad) {
        throw new NotFoundError("Disponibilidad no encontrada");
    }

    return disponibilidad;
};

const getDisponibilidadByMedico = (id) => {
    const disponibilidad = repo.getByMedico(id);

    if (!disponibilidad) {
        throw new Error("Disponibilidad no encontrada");
    }

    return disponibilidad;
}

const createDisponibilidad = (data) => {  //creamos la disponibilidad

    const disp = new Disponibilidad(
        Date.now().toString(), //aca generamos el id
        data.medicoId,
        data.diaSemana,
        data.horaDesde,
        data.horaHasta
    );

    if (disp.medicoId === undefined || disp.medicoId === null || disp.medicoId === "") {
        throw new BadRequestError("El medicoId es obligatorio"); //primera validacion
    }

    const diaNormalizado = normalizarDia(disp.diaSemana); //llamamos a normalizar dia

    if (!DIAS_SEMANA.includes(diaNormalizado)) {
        throw new BadRequestError("Dia de semana inválido");
    }

    const desde = horaAMinutos(disp.horaDesde); //obtenemos la hora
    const hasta = horaAMinutos(disp.horaHasta);

    if (desde >= hasta) {  //una validacion mas para que tenga sentido los horarios
        throw new BadRequestError("horaDesde debe ser menor que horaHasta");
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
        throw new ConflictError("Ya existe una disponibilidad superpuesta para ese médico");
    }

    disp.diaSemana = diaNormalizado;

    return repo.create(disp);  //mandamos a creear despues de chequear
};

const deleteDisponibilidad = (id) => {  // chequeamos que exista y luego mandamos a borrar
    const disp = repo.getById(id);

    if (!disp) {
        throw new NotFoundError("Disponibilidad no encontrada");
    }

    repo.remove(id);
};

const updateDisponibilidad = (id, data) => {
    const disp = repo.getById(id);

    if (!disp){
        throw new NotFoundError("Disponibilidad no encontrada");
    }

    const diaNormalizado = normalizarDia(data.diaSemana ?? disp.diaSemana);

    if (!DIAS_SEMANA.includes(diaNormalizado)) {
        throw new BadRequestError("Dia de semana inválido");
    }

    const desde = horaAMinutos(data.horaDesde ?? disp.horaDesde);
    const hasta = horaAMinutos(data.horaHasta ?? disp.horaHasta);

    if (desde >= hasta) {  //una validacion mas para que tenga sentido los horarios
        throw new BadRequestError("horaDesde debe ser menor que horaHasta");
    }

    const solapada = repo.getAll().some((existente) => {
        if (existente.id === id) return false;
        return (
            String(existente.medicoId) === String(data.medicoId ?? disp.medicoId) &&
            normalizarDia(existente.diaSemana) === diaNormalizado &&
            desde < horaAMinutos(existente.horaHasta) &&
            horaAMinutos(existente.horaDesde) < hasta
        );
    });

    if (solapada) {
        throw new ConflictError("Ya existe una disponibilidad superpuesta para ese médico");
    }

    return repo.update(id, data);
};

module.exports = {  //exportamos para que los demas modulos puedan usarnos
    getDisponibilidades,
    getDisponibilidadByMedico,
    getDisponibilidadById,
    createDisponibilidad,
    deleteDisponibilidad,
    updateDisponibilidad
};