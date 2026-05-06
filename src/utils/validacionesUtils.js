
const pacienteRepo = require("../repositories/pacienteRepository");
const medicoRepo = require("../repositories/medicoRepository");

const { validarObjectId } = require("../utils/mongoUtils");
const { NotFoundError } = require("../errors/AppError");

const validarPacienteExiste = async (pacienteId) => {
    validarObjectId(pacienteId, "El pacienteId");

    const paciente = await pacienteRepo.getById(pacienteId);

    if (!paciente) {
        throw new NotFoundError("Paciente no encontrado");
    }

    return paciente;
};

const validarMedicoExiste = async (medicoId) => {
    validarObjectId(medicoId, "El medicoId");

    const medico = await medicoRepo.getById(medicoId);

    if (!medico) {
        throw new NotFoundError("Médico no encontrado");
    }

    return medico;
};

module.exports = {
    validarPacienteExiste,
    validarMedicoExiste,
};