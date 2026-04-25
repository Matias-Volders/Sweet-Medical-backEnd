const { BadRequestError } = require("../errors/AppError");

const horaAMinutos = (hora) => {
    if (!/^\d{2}:\d{2}$/.test(hora)) {
        throw new BadRequestError("La hora debe tener formato HH:MM");
    }

    const [horas, minutos] = hora.split(":").map(Number);

    if (horas < 0 || horas > 23 || minutos < 0 || minutos > 59) {
        throw new BadRequestError("Hora inválida");
    }

    return horas * 60 + minutos;
};

module.exports = { horaAMinutos };