const { BadRequestError } = require("../errors/AppError");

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
    if (!dia || typeof dia !== "string") {
        throw new BadRequestError("La hora debe tener formato HH:MM");
    }

    const limpio = dia.trim().toLowerCase();

    if (limpio === "miércoles") return "miercoles";
    if (limpio === "sábado") return "sabado";

    return limpio;
};

const obtenerDiaDeFecha = (fecha) => {
    return DIAS_SEMANA[fecha.getDay()];
};

const formatearFechaHora = (fecha) => {
    return new Date(fecha).toLocaleString("es-AR", {
        dateStyle: "short",
        timeStyle: "short",
    });
};

const obtenerRangoManiana = () => {
    const desde = new Date();

    desde.setDate(desde.getDate() + 1);
    desde.setHours(0, 0, 0, 0);

    const hasta = new Date(desde);

    hasta.setHours(23, 59, 59, 999);

    return { desde, hasta };
};

module.exports = { normalizarDia, obtenerDiaDeFecha, DIAS_SEMANA, formatearFechaHora, obtenerRangoManiana};