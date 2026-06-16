const ServicioSchema = require("../db/schemas/ServicioSchema")

const getAll = () => ServicioSchema.find();
const getById = (id) => ServicioSchema.findById(id);
const getByNombre = (nombre) => ServicioSchema.findOne({ nombre: { $regex: new RegExp(`^${nombre}$`, "i") } });
const getByTipo = (tipo) => ServicioSchema.find(tipo ? { tipo } : {});
const getByNombreYTipo = (nombre, tipo) => ServicioSchema.findOne( {nombre, tipo });
const create = (data) => ServicioSchema.create(data);
const update = (id, data) => ServicioSchema.findByIdAndUpdate(id, data, {new: true});
const updateEstado = (id, activo) => {
    const updateData = { activo };
    return ServicioSchema.findByIdAndUpdate(id, updateData, {new: true});
};

module.exports = { getAll, getById, getByNombre, getByTipo, getByNombreYTipo, create, update, updateEstado };