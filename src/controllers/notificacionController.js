const service = require("../services/notificacionServices");

const getLeidas = async (req, res, next) => {
    try{
        res.json(await service.getLeidasByUserId(req.params.usuarioId));
    }catch (e) {next(e); }

};

const getNoLeidas = async (req, res, next) => {
    try{
        res.json(await service.getNoLeidasByUserId(req.params.usuarioId));
    }catch (e) {next(e); }

};

const marcarComoLeida = async (req, res, next) => {
    try{
        res.status(200).json(await service.marcarComoLeida(req.params.id));
    }catch (e) {next(e); }

};

module.exports = {getLeidas , getNoLeidas, marcarComoLeida};