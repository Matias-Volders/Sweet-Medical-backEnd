const PacienteSchema = require("../db/schemas/PacienteSchema");

const getAll = () => PacienteSchema.find().populate("usuarioId", "email rol activo");

const getById = (id) =>
    PacienteSchema.findById(id)
        .populate("usuarioId", "email rol activo")
        .populate("obraSocialId", "nombre")
        .populate("planId", "nombre");

const getByDni = (dni) => PacienteSchema.findOne({ dni });

const getByUsuario = (usuario) => PacienteSchema.findOne({ usuario });

const create = (data) => PacienteSchema.create(data);

const update = (id, data) =>
    PacienteSchema.findByIdAndUpdate(id, data, { new: true, runValidators: true });

const remove = (id) => PacienteSchema.findByIdAndDelete(id);

module.exports = {
    getAll,
    getById,
    getByDni,
    getByUsuario,
    create,
    update,
    remove,
};