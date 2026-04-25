
const disponibilidades = [
    { id: "1", medicoId: "1", diaSemana: "lunes",   horaDesde: "09:00", horaHasta: "12:00" },
    { id: "2", medicoId: "1", diaSemana: "martes",  horaDesde: "10:00", horaHasta: "13:00" },
    { id: "3", medicoId: "2", diaSemana: "lunes",   horaDesde: "08:00", horaHasta: "15:00" },  // ← esto
    { id: "4", medicoId: "2", diaSemana: "domingo", horaDesde: "09:00", horaHasta: "11:00" },  // ← y esto
];

const getAll = () => disponibilidades;

const getById = (id) => disponibilidades.find(d => d.id === id);

const getByMedico = (id) => disponibilidades.filter(d => d.medicoId === id);

const create = (disp) => {
    disponibilidades.push(disp);
    return disp;
};

const remove = (id) => {
    const index = disponibilidades.findIndex(d => d.id === id);
    if (index !== -1) disponibilidades.splice(index, 1);
};

const update = (id, data) => {
    const index = disponibilidades.findIndex(d => d.id === id);
    if (index === -1) return null;
    disponibilidades[index] = { ...disponibilidades[index], ...data };
    return disponibilidades[index];
};

module.exports = { getAll, getById, getByMedico,create, remove, update };