const usuarioRepo = require("../repositories/usuarioRepository");
const pacienteRepo = require("../repositories/pacienteRepository");
const medicoRepo = require("../repositories/medicoRepository");
const { BadRequestError, NotFoundError, ConflictError } = require("../errors/AppError");
const { validarObjectId } = require("../utils/mongoUtils");
const { RolUsuario } = require("../models/Usuario");

const getUsuarios = () => usuarioRepo.getAll();

const getUsuarioById = async (id) => {
    validarObjectId(id, "El usuarioId");

    const usuario = await usuarioRepo.getById(id);
    if (!usuario) throw new NotFoundError("Usuario no encontrado");

    return usuario;
};

const crearUsuario = async ({ email, password, rol, perfilId = null }) => {
    if (!email) throw new BadRequestError("El email del usuario es obligatorio");
    if (!password) throw new BadRequestError("La password del usuario es obligatoria");
    if (!rol) throw new BadRequestError("El rol del usuario es obligatorio");
    if (!Object.values(RolUsuario).includes(rol)) {
        throw new BadRequestError("El rol debe ser PACIENTE o MEDICO");
    }

    const existente = await usuarioRepo.getByEmail(email);
    if (existente) throw new ConflictError("Ya existe un usuario con ese email");

    return usuarioRepo.create({
        email,
        password,
        rol,
        perfilId,
        activo: true,
    });
};

const vincularPerfil = async (usuarioId, perfilId) => {
    await getUsuarioById(usuarioId);
    validarObjectId(perfilId, "El perfilId");

    return usuarioRepo.update(usuarioId, { perfilId });
};

const login = async ({ email, password }) => {
    if (!email) throw new BadRequestError("El email es obligatorio");
    if (!password) throw new BadRequestError("La password es obligatoria");

    const usuario = await usuarioRepo.getByEmail(email);
    if (!usuario || usuario.password !== password || usuario.activo === false) {
        throw new BadRequestError("Credenciales inválidas");
    }

    let perfil = null;

    if (usuario.rol === RolUsuario.PACIENTE && usuario.perfilId) {
        perfil = await pacienteRepo.getById(usuario.perfilId);
    }

    if (usuario.rol === RolUsuario.MEDICO && usuario.perfilId) {
        perfil = await medicoRepo.getById(usuario.perfilId);
    }

    return {
        usuario: {
            id: usuario._id,
            email: usuario.email,
            rol: usuario.rol,
            perfilId: usuario.perfilId,
        },
        perfil,
    };
};

module.exports = {
    getUsuarios,
    getUsuarioById,
    crearUsuario,
    vincularPerfil,
    login,
};
