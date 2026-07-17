const medicoRepo = require("../repositories/medicoRepository");
const usuarioService = require("../services/usuarioService");
const { BadRequestError, NotFoundError, ConflictError } = require("../errors/AppError");
const usuarioRepo = require("../repositories/usuarioRepository");
const servicioService = require("./servicioService");

const getMedicos = async ({ servicioId } = {}) => {
    if (servicioId) return medicoRepo.getByServicio(servicioId);
    return medicoRepo.getAll();
}

const getMedicoById = async (id) => {
    const medico = await medicoRepo.getById(id);
    if (!medico) throw new NotFoundError("Médico no encontrado");
    return medico;
};

const createMedico = async (data) => {
    const { nombre, matricula, usuario, email, password, sedes, servicios } = data;

    if (!nombre)    throw new BadRequestError("El nombre es obligatorio");
    if (!matricula) throw new BadRequestError("La matrícula es obligatoria");
    if (!usuario)   throw new BadRequestError("El usuario es obligatorio");

    const matriculaExiste = await medicoRepo.getByMatricula(matricula);
    if (matriculaExiste) throw new ConflictError("Ya existe un médico con esa matrícula");

    const usuarioExiste = await medicoRepo.getByUsuario(usuario);
    if (usuarioExiste) throw new ConflictError("Ya existe un médico con ese usuario");

    const usuarioCreado = await usuarioService.crearUsuario({
        email: email || usuario,
        password: password || "123456",
        rol: "MEDICO",
    });

    try {
        const medico = await medicoRepo.create({
            nombre,
            matricula,
            usuario,
            usuarioId: usuarioCreado._id,
            sedes: sedes || [],
            servicios: servicios || [],
        });

        await usuarioService.vincularPerfil(usuarioCreado._id, medico._id);

        return medicoRepo.getById(medico._id);
    } catch (e) {
        // Evita dejar un usuario huérfano si falló la creación del médico
        await usuarioRepo.remove(usuarioCreado._id);
        throw e;
    }
};

const updateMedico = async (id, data) => {
    const medico = await medicoRepo.getById(id);
    if (!medico) throw new NotFoundError("Médico no encontrado");

    if (data.matricula && data.matricula !== medico.matricula) {
        const matriculaExiste = await medicoRepo.getByMatricula(data.matricula);
        if (matriculaExiste) throw new ConflictError("Ya existe un médico con esa matrícula");
    }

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

const agregarServicio = async (medicoId, servicioId) => {
    const medico = await medicoRepo.getById(medicoId);
    if (!medico) throw new NotFoundError("Médico no encontrado");

    await servicioService.getServicioById(servicioId);

    if (medico.servicios.map(s => s.toString()).includes(servicioId)) {
        throw new ConflictError("El médico ya tiene este servicio.");
    }

    return medicoRepo.agregarServicio(medicoId, servicioId);
};

const removerServicio = async (medicoId, servicioId) => {
    const medico = await medicoRepo.getById(medicoId);
    if (!medico) throw new NotFoundError("Médico no encontrado");

    return medicoRepo.removerServicio(medicoId, servicioId);
}

module.exports = { getMedicos, getMedicoById, createMedico, updateMedico, deleteMedico, agregarServicio, removerServicio };
