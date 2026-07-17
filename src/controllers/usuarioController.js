const service = require("../services/usuarioService");

const getUsuarios = async (req, res, next) => {
    try {
        res.json(await service.getUsuarios());
    } catch (e) {
        next(e);
    }
};

const getUsuarioById = async (req, res, next) => {
    try {
        res.json(await service.getUsuarioById(req.params.id));
    } catch (e) {
        next(e);
    }
};

const crearUsuario = async (req, res, next) => {
    try {
        res.status(201).json(await service.crearUsuario(req.body));
    } catch (e) {
        next(e);
    }
};

const modificarUsuario = async (req, res, next) => {
    try {
        const actualizado = await service.modificarUsuario(req.params.id, req.body.email);
        res.status(200).json(actualizado);
    } catch (e) {
        next(e);
    }
};

const login = async (req, res, next) => {
    setTimeout(async () => {
        try {
            const { email, password } = req.body;
            res.json(await service.login(email, password));
        } catch (e) {
            next(e);
        }
    }, 3000);
    console.log("login")
};

module.exports = {
    getUsuarios,
    getUsuarioById,
    crearUsuario,
    login,
    modificarUsuario
};
