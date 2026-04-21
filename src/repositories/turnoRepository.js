
const turnos = [
    {
        id: "1",
        medicoId: "1",
        pacienteId: "10",
        fechaHora: "2026-05-20T10:00:00",
        estado: "RESERVADO",
        historialEstados: [],
        costo: 0
    },
    {
        id: "2",
        medicoId: "2",
        pacienteId: "11",
        fechaHora: "2026-05-20T11:00:00",
        estado: "RESERVADO",
        historialEstados: [],
        costo: 0
    },
    {
        id: "3",
        medicoId: "1",
        pacienteId: "12",
        fechaHora: "2026-05-21T09:30:00",
        estado: "RESERVADO",
        historialEstados: [],
        costo: 0
    }
];
const getAll = () => turnos; //devuelve todos los turnos

const getById = (id) => turnos.find(t => t.id === id); 


const create = (turno) => {
    turnos.push(turno);
    return turno;
};

const update = (id, data) => {
    const index = turnos.findIndex(t => t.id === id);
    if  (index === -1) return null;
    // spread operator --> Para solo modificar lo que va por data y dejar lo demás igual
    turnos[index] = { ...turnos[index], ...data };
    return turnos[index];
}

const replace = (id, data) => {
    const index = turnos.findIndex(t => t.id ===id);
    if (index === -1) return null;
    // Solo mantenemos el id
    turnos[index] = {id: turnos[index].id, ...data};
    return turnos[index];
}

const remove = (id) => {
    const index = turnos.findIndex(t => t.id === id);
    if (index !== -1) turnos.splice(index, 1);
};


module.exports = { getAll, getById, create, update, replace, remove };