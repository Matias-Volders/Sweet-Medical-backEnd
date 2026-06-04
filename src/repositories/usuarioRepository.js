const UsuarioSchema = require("../db/schemas/UsuarioSchema");

const getAll = () => UsuarioSchema.find();

const getById = (id) => UsuarioSchema.findById(id);

const getByEmail = (email) => UsuarioSchema.findOne({ email: String(email).toLowerCase().trim(), activo: true });

const create = (data) => UsuarioSchema.create(data);

const update = (id, data) =>
    UsuarioSchema.findByIdAndUpdate(id, data, { new: true, runValidators: true });

const remove = (id) => UsuarioSchema.findByIdAndDelete(id);

module.exports = {
    getAll,
    getById,
    getByEmail,
    create,
    update,
    remove,
};
