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
    try {
        res.status(200).json(await service.marcarComoLeida(req.params.notificacionId));
    } catch (e) { next(e); }
};

// Controller para testear
const generarRecordatoriosManiana = async (req, res, next) => {
    try {
        const result = await service.generarRecordatoriosManiana(
            req.params.usuarioId
        );

        res.status(201).json(result);
    } catch (e) {
        next(e);
    }
};

module.exports = {getLeidas , getNoLeidas, marcarComoLeida, generarRecordatoriosManiana};
