
const disponibilidades = [
    {
        id: "1",
        medicoId: "1",
        diaSemana: "lunes",
        horaDesde: "09:00",
        horaHasta: "12:00"
    },
    {
        id: "2",
        medicoId: "1",
        diaSemana: "martes",
        horaDesde: "10:00",
        horaHasta: "13:00"
    }
];

const getAll = () => disponibilidades;

const getById = (id) => disponibilidades.find(d => d.id === id);

const create = (disp) => {
    disponibilidades.push(disp);
    return disp;
};

const remove = (id) => {
    const index = disponibilidades.findIndex(d => d.id === id);
    if (index !== -1) disponibilidades.splice(index, 1);
};

module.exports = { getAll, getById, create, remove };