const repo = require("../repositories/notificacionRepository");
const { BadRequestError, NotFoundError, ConflictError } = require("../errors/AppError");
const { validarUsuarioExiste, validarNotificacionExiste } = require("../utils/validacionesUtils");

const getLeidasByUserId = async (userId) => {
    await validarUsuarioExiste(userId);

    return repo.getLeidasByUserId(userId);
};

const getNoLeidasByUserId = async (userId) => {
    await validarUsuarioExiste(userId);

    return repo.getNoLeidasByUserId(userId);
};

const marcarComoLeida = async (notificationId) => {
    await validarNotificacionExiste(notificationId);
    
    return repo.marcarComoLeida(notificationId);
};