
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

module.exports = { horaAMinutos };