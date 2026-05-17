const repo = require("../repositories/disponibilidadRepository");
const { normalizarDia, DIAS_SEMANA } = require("../utils/dateUtils");
const { horaAMinutos } = require("../utils/timeUtils");
const { BadRequestError, NotFoundError, ConflictError } = require("../errors/AppError");
const Disponibilidad = require("../models/disponibilidad");
const { validarMedicoExiste } = require("../utils/validacionesUtils");
const serviceServicio = require("../services/servicioService")

const getDisponibilidades = () => repo.getAll();

const getDisponibilidadById = async (id) => {
    const disponibilidad = await repo.getById(id);
    if (!disponibilidad) throw new NotFoundError("Disponibilidad no encontrada");
    return disponibilidad;
};

const getDisponibilidadByMedico = async (id, filtros = {}) => {
    const disponibilidades = await repo.getByMedico(id);

    if (!filtros.tipoServicio && !filtros.servicioId) return disponibilidades;

    const ServicioSchema = require("../db/schemas/ServicioSchema");
    const ids = disponibilidades.map((d) => d.servicioId);
    const servicios = await ServicioSchema.find({ _id: { $in: ids } }).select("_id tipo").lean();
    const mapaServicios = Object.fromEntries(servicios.map((s) => [String(s._id), s]));

    return disponibilidades.filter((d) => {
        const srv = mapaServicios[String(d.servicioId)];
        if (!srv) return false;
        if (filtros.servicioId && String(d.servicioId) !== String(filtros.servicioId)) return false;
        if (filtros.tipoServicio && srv.tipo !== filtros.tipoServicio) return false;
        return true;
    });
};

const createDisponibilidad = async (data) => {
    if (!data.medicoId) throw new BadRequestError("El medicoId es obligatorio");
    if(!data.servicioId) throw new BadRequestError("El servicioId es obligatorio");

    // Está bien usar esto aca? Es para validar si el servicio existe
    await serviceServicio.getServicioById(data.servicioId);

    await validarMedicoExiste(data.medicoId);

    const diaNormalizado = normalizarDia(data.diaSemana);
    if (!DIAS_SEMANA.includes(diaNormalizado)) throw new BadRequestError("Día de semana inválido");

    const desde = horaAMinutos(data.horaDesde);
    const hasta = horaAMinutos(data.horaHasta);
    if (desde >= hasta) throw new BadRequestError("horaDesde debe ser menor que horaHasta");

    const existentes = await repo.getByMedico(data.medicoId);
    const solapada = existentes.some((existente) =>
        normalizarDia(existente.diaSemana) === diaNormalizado &&
        desde < horaAMinutos(existente.horaHasta) &&
        horaAMinutos(existente.horaDesde) < hasta
    );
    if (solapada) throw new ConflictError("Ya existe una disponibilidad superpuesta para ese médico");

    return repo.create({ ...data, diaSemana: diaNormalizado });
};

const deleteDisponibilidad = async (id) => {
    const disp = await repo.getById(id);
    if (!disp) throw new NotFoundError("Disponibilidad no encontrada");
    await repo.remove(id);
};

const updateDisponibilidad = async (id, data) => {
    const disp = await repo.getById(id);
    if (!disp) throw new NotFoundError("Disponibilidad no encontrada");

    const diaNormalizado = normalizarDia(data.diaSemana ?? disp.diaSemana);
    if (!DIAS_SEMANA.includes(diaNormalizado)) throw new BadRequestError("Día de semana inválido");

    const desde = horaAMinutos(data.horaDesde ?? disp.horaDesde);
    const hasta = horaAMinutos(data.horaHasta ?? disp.horaHasta);
    if (desde >= hasta) throw new BadRequestError("horaDesde debe ser menor que horaHasta");

    const existentes = await repo.getByMedico(data.medicoId ?? disp.medicoId);
    const solapada = existentes.some((existente) => {
        if (String(existente._id) === String(id)) return false;
        return (
            normalizarDia(existente.diaSemana) === diaNormalizado &&
            desde < horaAMinutos(existente.horaHasta) &&
            horaAMinutos(existente.horaDesde) < hasta
        );
    });
    if (solapada) throw new ConflictError("Ya existe una disponibilidad superpuesta para ese médico");

    // Está bien usar esto aca? Es para validar si el servicio existe
    if (data.servicioId) await serviceServicio.getServicioById(data.servicioId);

    return repo.update(id, { ...data, diaSemana: diaNormalizado });
};

module.exports = {
    getDisponibilidades,
    getDisponibilidadById,
    getDisponibilidadByMedico,
    createDisponibilidad,
    deleteDisponibilidad,
    updateDisponibilidad,
};