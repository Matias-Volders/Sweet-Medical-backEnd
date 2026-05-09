const { validarObjectId } = require("../utils/mongoUtils");
const repo = require("../repositories/pacienteRepository");
const obraSocialService = require("../services/obraSocialService");
const { BadRequestError, NotFoundError, ConflictError } = require("../errors/AppError");

const getPacientes = () => repo.getAll();

const getPacienteById = async (id) => {
    validarObjectId(id, "El id del paciente");
    const paciente = await repo.getById(id);
    if (!paciente) throw new NotFoundError("Paciente no encontrado");
    return paciente;
};

// Valida que el plan exista y pertenezca a la obra social indicada
const validarObraSocialYPlan = async (obraSocialId, planId) => {
    // Ambos deben venir juntos o ninguno
    if (obraSocialId && !planId) throw new BadRequestError("Si se indica obraSocialId, el planId es obligatorio");
    if (planId && !obraSocialId) throw new BadRequestError("Si se indica planId, el obraSocialId es obligatorio");
    if (!obraSocialId && !planId) return; // sin cobertura, válido

    validarObjectId(obraSocialId, "La obraSocialId");
    validarObjectId(planId, "El planId");

    // Valida que la obra social exista (lanza NotFoundError si no)
    await obraSocialService.getObraSocialById(obraSocialId);

    // Valida que el plan exista y pertenezca a esa obra social
    const plan = await obraSocialService.getPlanById(planId);
    if (String(plan.obraSocialId) !== String(obraSocialId)) {
        throw new BadRequestError("El plan no pertenece a la obra social indicada");
    }
};

const createPaciente = async (data) => {
    const { nombre, dni, usuario, obraSocialId, planId } = data;

    if (!nombre)  throw new BadRequestError("El nombre es obligatorio");
    if (!dni)     throw new BadRequestError("El dni es obligatorio");
    if (!usuario) throw new BadRequestError("El usuario es obligatorio");

    await validarObraSocialYPlan(obraSocialId, planId);

    const pacienteConMismoDni = await repo.getByDni(dni);
    if (pacienteConMismoDni) throw new ConflictError("Ya existe un paciente con ese DNI");

    const pacienteConMismoUsuario = await repo.getByUsuario(usuario);
    if (pacienteConMismoUsuario) throw new ConflictError("Ya existe un paciente con ese usuario");

    return repo.create({
        nombre,
        dni,
        usuario,
        obraSocialId: obraSocialId || null,
        planId:       planId       || null,
    });
};

const updatePaciente = async (id, data) => {
    validarObjectId(id, "El id del paciente");

    const paciente = await repo.getById(id);
    if (!paciente) throw new NotFoundError("Paciente no encontrado");

    // Si viene alguno de los dos, revalidar ambos
    const nuevoObraSocialId = data.obraSocialId !== undefined ? data.obraSocialId : String(paciente.obraSocialId || "");
    const nuevoPlanId       = data.planId       !== undefined ? data.planId       : String(paciente.planId       || "");
    if (data.obraSocialId !== undefined || data.planId !== undefined) {
        await validarObraSocialYPlan(nuevoObraSocialId || null, nuevoPlanId || null);
    }

    if (data.dni) {
        const pacienteConMismoDni = await repo.getByDni(data.dni);
        if (pacienteConMismoDni && String(pacienteConMismoDni._id) !== String(id))
            throw new ConflictError("Ya existe otro paciente con ese DNI");
    }

    if (data.usuario) {
        const pacienteConMismoUsuario = await repo.getByUsuario(data.usuario);
        if (pacienteConMismoUsuario && String(pacienteConMismoUsuario._id) !== String(id))
            throw new ConflictError("Ya existe otro paciente con ese usuario");
    }

    return repo.update(id, data);
};

const deletePaciente = async (id) => {
    validarObjectId(id, "El id del paciente");
    const paciente = await repo.getById(id);
    if (!paciente) throw new NotFoundError("Paciente no encontrado");
    await repo.remove(id);
};

module.exports = {
    getPacientes,
    getPacienteById,
    createPaciente,
    updatePaciente,
    deletePaciente,
};