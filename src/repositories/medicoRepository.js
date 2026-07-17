const MedicoSchema = require("../db/schemas/MedicoSchema");
const mongoose = require("mongoose");

const getAll = () => MedicoSchema.find().populate("servicios").populate("usuarioId", "email rol activo");

const getById = (id) => MedicoSchema.findById(id).populate("servicios").populate("usuarioId", "email rol activo");

const getByMatricula = (matricula) => MedicoSchema.findOne({ matricula });

const getByUsuario = (usuario) => MedicoSchema.findOne({ usuario });

const create = (data) => MedicoSchema.create(data);

const update = (id, data) =>
    MedicoSchema.findByIdAndUpdate(id, data, { new: true }).populate("servicios");

const remove = (id) => MedicoSchema.findByIdAndDelete(id);

const getByServicio = (servicioId) => MedicoSchema.find({ servicios: servicioId });

const agregarServicio = (medicoId, servicioId) =>
    MedicoSchema.findByIdAndUpdate (
        medicoId,
        { $addToSet: {servicios: servicioId} },
        { new: true }
    ).populate("servicios");

const removerServicio = (medicoId, servicioId) =>
    MedicoSchema.findByIdAndUpdate(
        medicoId,
        { $pull: {servicios: servicioId} },
        { new: true }
    ).populate("servicios");

module.exports = { getAll, getById, getByMatricula, getByUsuario, getByServicio, create, update, remove, agregarServicio, removerServicio };