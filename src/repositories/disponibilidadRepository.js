const DisponibilidadSchema = require("../db/schemas/DisponibilidadSchema");

const getAll = () => DisponibilidadSchema.find();

const getById = (id) => DisponibilidadSchema.findById(id);

const getByMedico = (medicoId) => DisponibilidadSchema.find({ medicoId }).populate("servicioId");

const create = (data) => DisponibilidadSchema.create(data);

const update = (id, data) =>
    DisponibilidadSchema.findByIdAndUpdate(id, data, { new: true });

const remove = (id) => DisponibilidadSchema.findByIdAndDelete(id);

module.exports = { getAll, getById, getByMedico, create, update, remove };