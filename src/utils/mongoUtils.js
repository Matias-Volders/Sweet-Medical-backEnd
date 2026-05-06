const mongoose = require("mongoose");
const { BadRequestError } = require("../errors/AppError");

const validarObjectId = (id, campo) => {
    if (id && !mongoose.Types.ObjectId.isValid(id)) {
        throw new BadRequestError(`${campo} no es válido`);
    }
};

module.exports = {
    validarObjectId,
};