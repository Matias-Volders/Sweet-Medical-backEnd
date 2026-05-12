
const pacienteRepo = require("../repositories/pacienteRepository");
const medicoRepo = require("../repositories/medicoRepository");
const notificacionRepo = require("../repositories/notificacionRepository");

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

const validarUsuarioExiste = async (usuarioId) => {
    validarObjectId(usuarioId, "El usuarioId");

    const medico = await medicoRepo.getById(usuarioId);
    const paciente = await pacienteRepo.getById(usuarioId);
    
    if(!medico && !paciente){
        throw new NotFoundError("Usuario no encontrado");
    }  

};

const validarNotificacionExiste = async (notificacionId) => {
    validarObjectId(notificacionId, "La notificacionID");

    const notificacion = await notificacionRepo.getById(notificacionId);

    if (!notificacion) {
        throw new NotFoundError("Notificación no encontrada");
    }

    return notificacion;

};

module.exports = {
    validarPacienteExiste,
    validarMedicoExiste,
    validarUsuarioExiste,
    validarNotificacionExiste,
};