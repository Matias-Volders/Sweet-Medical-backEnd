const usuarioRepo = require("../repositories/usuarioRepository");
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs')
const { UnauthorizedError, BadRequestError, NotFoundError, ConflictError } = require('../errors/AppError');
const { validarObjectId} = require("../utils/mongoUtils");
const {RolUsuario} = require("../models/Usuario");

const login = async (email, password) => {
    if (!email) throw new BadRequestError("El email es obligatorio");
    if (!password) throw new BadRequestError("La password es obligatoria");

    const usuario = await usuarioRepo.getByEmail(email);
    if (!usuario) throw new UnauthorizedError("Credenciales inválidas");

    const esValida = await bcrypt.compare(password, usuario.password);
    if (!esValida) throw new UnauthorizedError("Credenciales inválidas");

    const token = jwt.sign(
        {
            sub: usuario.id,
            email: usuario.email,
            rol: usuario.rol,
            perfilId: usuario.perfilId
        },
        process.env.JWT_SECRET
    );

    return {
        token,
        usuario: {
            id: usuario.id,
            email: usuario.email,
            rol: usuario.rol,
            perfilId: usuario.perfilId
        }
    };
};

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

    const passwordHash = await bcrypt.hash(password, 10);

    return usuarioRepo.create({
        email,
        password: passwordHash,
        rol,
        perfilId,
        activo: true,
    });
};

const modificarUsuario = async (usuarioId, email) => {
    if (!email) throw new BadRequestError("El email del usuario es obligatorio");
    const existente = await usuarioRepo.getByEmail(email);
    if (existente) throw new ConflictError("Ya existe un usuario con ese email");
    return usuarioRepo.update(usuarioId, { email });
}

const vincularPerfil = async (usuarioId, perfilId) => {
    await getUsuarioById(usuarioId);
    validarObjectId(perfilId, "El perfilId");

    return usuarioRepo.update(usuarioId, { perfilId });
};

module.exports = {
    getUsuarios,
    getUsuarioById,
    crearUsuario,
    vincularPerfil,
    login,
    modificarUsuario
};
