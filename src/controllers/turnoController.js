const service = require("../services/turnoService");

const getTurnos = async (req, res, next) => {
    try {
        res.json(await service.getTurnos());
    } catch (e) { next(e); }
};

const getTurnoById = async (req, res, next) => {
    try {
        res.json(await service.getTurnoById(req.params.id));
    } catch (e) { next(e); }
};

const getTurnosByMedico = async (req, res, next) => {
    try {
        res.json(await service.getTurnosByMedico(req.params.medicoId));
    } catch (e) { next(e); }
};

const getHistorialPaciente = async (req, res, next) => {
    try {
        res.json(await service.getHistorialPaciente(req.params.pacienteId, req.query.medicoId));
    } catch (e) { next(e); }
};

const getHistorialPacientePorMedico = async (req, res, next) => {
    try {
        res.json(await service.getHistorialPaciente(req.params.pacienteId, req.params.medicoId));
    } catch (e) { next(e); }
};
// timeout para simular retraso en la respuesta (para poder ver icono de carga en front)
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const buscarTurnos = async (req, res, next) => {
    try {
        await delay(3000);
        const {
            medicoId,
            servicioId,
            sede,
            fechaDesde,
            fechaHasta,
            tipoServicio,
            nombreServicio,
            page,
            limit,
            ordenCampo,
            ordenDireccion,
            pacienteId,
        } = req.query;

        const resultado = await service.buscarTurnos({
            filtros: {
                medicoId,
                servicioId,
                sede,
                fechaDesde,
                fechaHasta,
                tipoServicio,
                nombreServicio,
                estado: "DISPONIBLE",
            },
            paginacion: { page, limit },
            orden: { campo: ordenCampo, direccion: ordenDireccion },
            pacienteId,
        });

        res.json(resultado);
    } catch (e) {
        next(e);
    }
};
const crearTurnoDisponible = async (req, res, next) => {
    try {
        res.status(201).json(await service.crearTurnoDisponible(req.body));
    } catch (e) { next(e); }
};

const reservarTurno = async (req, res, next) => {
    try {
        const { pacienteId } = req.body;
        res.json(await service.reservarTurno(req.params.id, pacienteId));
    } catch (e) { next(e); }
};

const cancelarTurnoPaciente = async (req, res, next) => {
    try {
        const { pacienteId, motivo } = req.body;
        res.json(await service.cancelarTurnoPaciente(req.params.id, pacienteId, motivo));
    } catch (e) { next(e); }
};

const cancelarTurnoMedico = async (req, res, next) => {
    try {
        const { medicoId, motivo } = req.body;
        res.json(await service.cancelarTurnoMedico(req.params.id, medicoId, motivo));
    } catch (e) { next(e); }
};

const marcarRealizado = async (req, res, next) => {
    try {
        const { medicoId } = req.body;
        res.json(await service.marcarRealizado(req.params.id, medicoId));
    } catch (e) { next(e); }
};

const proponerCambioFecha = async (req, res, next) => {
    try {
        const { nuevaFechaHora, propuestoPor, actorId } = req.body;
        res.json(await service.proponerCambioFecha(req.params.id, nuevaFechaHora, propuestoPor, actorId));
    } catch (e) { next(e); }
};

const responderPropuestaCambio = async (req, res, next) => {
    try {
        const { aceptar, actorId } = req.body;
        res.json(await service.responderPropuestaCambio(req.params.id, aceptar, actorId));
    } catch (e) { next(e); }
};

const cambiarTurno = async (req, res, next) => {
    try {
        const { pacienteId, nuevoTurnoId, motivo } = req.body;
        res.json(await service.cambiarTurno(req.params.id, pacienteId, nuevoTurnoId, motivo));
    } catch (e) { next(e); }
};

module.exports = {
    getTurnos, getTurnoById, getTurnosByMedico, getHistorialPaciente, getHistorialPacientePorMedico,
    buscarTurnos, crearTurnoDisponible, reservarTurno,
    cancelarTurnoPaciente, cancelarTurnoMedico,
    marcarRealizado, proponerCambioFecha, responderPropuestaCambio, cambiarTurno,
};
