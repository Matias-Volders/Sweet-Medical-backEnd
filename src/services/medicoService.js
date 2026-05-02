const medicoRepo = require("../repositories/medicoRepository");
const { BadRequestError, NotFoundError, ConflictError } = require("../errors/AppError");

const getMedicos = () => medicoRepo.getAll();

const getMedicoById = async (id) => {
    const medico = await medicoRepo.getById(id);
    if (!medico) throw new NotFoundError("Médico no encontrado");
    return medico;
};

const createMedico = async (data) => {
    const { nombre, matricula, usuario, sedes } = data;

    if (!nombre)    throw new BadRequestError("El nombre es obligatorio");
    if (!matricula) throw new BadRequestError("La matrícula es obligatoria");
    if (!usuario)   throw new BadRequestError("El usuario es obligatorio");

    const matriculaExiste = await medicoRepo.getByMatricula(matricula);
    if (matriculaExiste) throw new ConflictError("Ya existe un médico con esa matrícula");

    const usuarioExiste = await medicoRepo.getByUsuario(usuario);
    if (usuarioExiste) throw new ConflictError("Ya existe un médico con ese usuario");

    return medicoRepo.create({ nombre, matricula, usuario, sedes: sedes || [] });
};

const updateMedico = async (id, data) => {
    const medico = await medicoRepo.getById(id);
    if (!medico) throw new NotFoundError("Médico no encontrado");

    // Si cambia la matrícula, verificar que no exista en otro médico
    if (data.matricula && data.matricula !== medico.matricula) {
        const matriculaExiste = await medicoRepo.getByMatricula(data.matricula);
        if (matriculaExiste) throw new ConflictError("Ya existe un médico con esa matrícula");
    }

    // Si cambia el usuario, verificar que no exista en otro médico
    if (data.usuario && data.usuario !== medico.usuario) {
        const usuarioExiste = await medicoRepo.getByUsuario(data.usuario);
        if (usuarioExiste) throw new ConflictError("Ya existe un médico con ese usuario");
    }

    return medicoRepo.update(id, data);
};

const deleteMedico = async (id) => {
    const medico = await medicoRepo.getById(id);
    if (!medico) throw new NotFoundError("Médico no encontrado");
    await medicoRepo.remove(id);
};

module.exports = { getMedicos, getMedicoById, createMedico, updateMedico, deleteMedico };