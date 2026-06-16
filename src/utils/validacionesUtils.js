const pacienteRepo = require("../repositories/pacienteRepository");
const medicoRepo = require("../repositories/medicoRepository");
const usuarioRepo = require("../repositories/usuarioRepository");
const notificacionRepo = require("../repositories/notificacionRepository");
const servicioRepo = require("../repositories/servicioRepository");

const { validarObjectId } = require("../utils/mongoUtils");
const { NotFoundError, BadRequestError, ConflictError} = require("../errors/AppError");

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

    const usuario = await usuarioRepo.getById(usuarioId);

    if (!usuario) {
        throw new NotFoundError("Usuario no encontrado");
    }

    return usuario;
};

const validarNotificacionExiste = async (notificacionId) => {
    validarObjectId(notificacionId, "La notificacionID");

    const notificacion = await notificacionRepo.getById(notificacionId);

    if (!notificacion) {
        throw new NotFoundError("Notificación no encontrada");
    }

    return notificacion;
};

const validarNombreServicio = async (nuevoNombre) => {
    const nombre = await servicioRepo.getByNombre(nuevoNombre);
    if (nombre){
        throw new ConflictError("Ya existe el servicio con ese nombre");
    }
};

const validarTipoServicio = (tipo) => {
    const TIPOS_VALIDOS = ["ESPECIALIDAD", "PRACTICA"];
    if (!TIPOS_VALIDOS.includes(tipo)) throw new BadRequestError("El tipo debe ser ESPECIALIDAD o PRACTICA");
};

module.exports = {
    validarPacienteExiste,
    validarMedicoExiste,
    validarUsuarioExiste,
    validarNotificacionExiste,
    validarNombreServicio,
    validarTipoServicio
};
