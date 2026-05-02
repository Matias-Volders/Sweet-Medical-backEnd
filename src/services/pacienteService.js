const mongoose = require("mongoose");
const repo = require("../repositories/pacienteRepository");
const { BadRequestError, NotFoundError, ConflictError } = require("../errors/AppError");

const validarObjectId = (id, campo) => {
    if (id && !mongoose.Types.ObjectId.isValid(id)) {
        throw new BadRequestError(`${campo} no es válido`);
    }
};

const getPacientes = () => repo.getAll();

const getPacienteById = async (id) => {
    validarObjectId(id, "El id del paciente");

    const paciente = await repo.getById(id);

    if (!paciente) {
        throw new NotFoundError("Paciente no encontrado");
    }

    return paciente;
};

const createPaciente = async (data) => {
    const { nombre, dni, usuario, obraSocialId, planId } = data;

    if (!nombre) throw new BadRequestError("El nombre es obligatorio");
    if (!dni) throw new BadRequestError("El dni es obligatorio");
    if (!usuario) throw new BadRequestError("El usuario es obligatorio");

    validarObjectId(obraSocialId, "La obraSocialId");
    validarObjectId(planId, "El planId");

    const pacienteConMismoDni = await repo.getByDni(dni);
    if (pacienteConMismoDni) {
        throw new ConflictError("Ya existe un paciente con ese DNI");
    }

    const pacienteConMismoUsuario = await repo.getByUsuario(usuario);
    if (pacienteConMismoUsuario) {
        throw new ConflictError("Ya existe un paciente con ese usuario");
    }

    return repo.create({
        nombre,
        dni,
        usuario,
        obraSocialId: obraSocialId || null,
        planId: planId || null,
    });
};

const updatePaciente = async (id, data) => {
    validarObjectId(id, "El id del paciente");

    const paciente = await repo.getById(id);
    if (!paciente) {
        throw new NotFoundError("Paciente no encontrado");
    }

    if (data.obraSocialId) validarObjectId(data.obraSocialId, "La obraSocialId");
    if (data.planId) validarObjectId(data.planId, "El planId");

    if (data.dni) {
        const pacienteConMismoDni = await repo.getByDni(data.dni);

        if (pacienteConMismoDni && String(pacienteConMismoDni._id) !== String(id)) {
            throw new ConflictError("Ya existe otro paciente con ese DNI");
        }
    }

    if (data.usuario) {
        const pacienteConMismoUsuario = await repo.getByUsuario(data.usuario);

        if (pacienteConMismoUsuario && String(pacienteConMismoUsuario._id) !== String(id)) {
            throw new ConflictError("Ya existe otro paciente con ese usuario");
        }
    }

    return repo.update(id, data);
};

const deletePaciente = async (id) => {
    validarObjectId(id, "El id del paciente");

    const paciente = await repo.getById(id);
    if (!paciente) {
        throw new NotFoundError("Paciente no encontrado");
    }

    await repo.remove(id);
};

module.exports = {
    getPacientes,
    getPacienteById,
    createPaciente,
    updatePaciente,
    deletePaciente,
};