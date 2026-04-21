const repo = require("../repositories/disponibilidadRepository");

const DIAS_VALIDOS = [  //array con los dias de la semana
    "lunes",
    "martes",
    "miercoles",
    "jueves",
    "viernes",
    "sabado",
    "domingo"
];

const getDisponibilidades = () => repo.getAll();

const getDisponibilidadById = (id) => {
    const disponibilidad = repo.getById(id);

    if (!disponibilidad) {
        throw new Error("Disponibilidad no encontrada");
    }

    return disponibilidad;
};


const normalizarDia = (dia) => {      /// no usamos tilde todoo en minuscula
    if (!dia || typeof dia !== "string") {
        throw new Error("El diaSemana es obligatorio");
    }

    const limpio = dia.trim().toLowerCase();

    if (limpio === "miércoles") return "miercoles";
    if (limpio === "sábado") return "sabado";

    return limpio;
};

const horaAMinutos = (hora) => {  // nos fijamos que la hora cumpla con lo indicado
    if (!/^\d{2}:\d{2}$/.test(hora)) {
        throw new Error("La hora debe tener formato HH:MM");
    }

    const [horas, minutos] = hora.split(":").map(Number);

    if (horas < 0 || horas > 23 || minutos < 0 || minutos > 59) {
        throw new Error("Hora inválida");
    }

    return horas * 60 + minutos;
};

const createDisponibilidad = (disp) => {  //creamos la disponibilidad
    if (disp.medicoId === undefined || disp.medicoId === null || disp.medicoId === "") {
        throw new Error("El medicoId es obligatorio"); //primera validacion
    }

    const diaNormalizado = normalizarDia(disp.diaSemana); //llamamos a normalizar dia

    if (!DIAS_VALIDOS.includes(diaNormalizado)) {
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

module.exports = {  //exportamos para que los demas modulos puedan usarnos
    getDisponibilidades,
    getDisponibilidadById,
    createDisponibilidad,
    deleteDisponibilidad
};