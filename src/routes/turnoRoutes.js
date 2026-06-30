const express = require("express");
const router  = express.Router();
const controller  = require("../controllers/turnoController");
const { verificarToken } = require("../middlewares/authHandler")

router.get("/", verificarToken, controller.getTurnos);
router.get("/buscar", verificarToken, controller.buscarTurnos);
router.get("/medico/:medicoId", verificarToken, controller.getTurnosByMedico);
router.get("/paciente/:pacienteId/historial", verificarToken, controller.getHistorialPaciente);
router.get("/medico/:medicoId/paciente/:pacienteId/historial", verificarToken, controller.getHistorialPacientePorMedico);
router.get("/:id", verificarToken, controller.getTurnoById);
router.post("/", verificarToken, controller.crearTurnoDisponible);
router.patch("/:id/reservar", verificarToken, controller.reservarTurno);
router.patch("/:id/cancelar-paciente", verificarToken, controller.cancelarTurnoPaciente);
router.patch("/:id/cancelar-medico", verificarToken, controller.cancelarTurnoMedico);
router.patch("/:id/realizado", verificarToken, controller.marcarRealizado);
router.patch("/:id/propuesta-cambio", verificarToken, controller.proponerCambioFecha);
router.patch("/:id/responder-cambio", verificarToken, controller.responderPropuestaCambio);
router.patch("/:id/cambiar", verificarToken, controller.cambiarTurno);

module.exports = router;

/**
 * @swagger
 * /turnos:
 *   post:
 *     summary: Crea un nuevo turno en base a la disponibilidad
 *     tags: [Turnos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - medicoId
 *               - fechaHora
 *               - sede
 *               - servicioId
 *             properties:
 *               medicoId:
 *                 type: string
 *               fechaHora:
 *                  type: string
 *                  format: date-time
 *               sede:
 *                  type: string
 *               servicioId:
 *                  type: string
 *     responses:
 *       '201':
 *         description: Turno creado exitosamente
 *       '400':
 *         description: Datos inválidos
 */

/**
 * @swagger
 * /turnos:
 *   get:
 *     summary: Obtiene todos los turnos
 *     tags: [Turnos]
 *     responses:
 *       '200':
 *         description: Turno obtenido exitosamente
 */

/**
 * @swagger
 * /turnos/{id}:
 *   get:
 *     summary: Obtener un turno por id
 *     tags: [Turnos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Turno obtenida exitosamente
 *       '404':
 *         description: Turno no encontrado
 */

/**
 * @swagger
 * /turnos/buscar:
 *   get:
 *     summary: Buscar un turno
 *     tags: [Turnos]
 *     parameters:
 *       - in: query
 *         name: tipoServicio
 *         required: false
 *         schema:
 *           type: string
 *           enum: [ESPECIALIDAD, PRACTICA]
 *         description: Filtra por tipo de servicio
 *       - in: query
 *         name: nombreServicio
 *         required: false
 *         schema:
 *           type: string
 *         description: Filtra por nombre de especialidad o práctica (búsqueda parcial)
 *       - in: query
 *         name: medicoId
 *         required: false
 *         schema:
 *           type: string
 *       - in: query
 *         name: servicioId
 *         required: false
 *         schema:
 *           type: string
 *       - in: query
 *         name: sede
 *         required: false
 *         schema:
 *           type: string
 *       - in: query
 *         name: fechaDesde
 *         required: false
 *         schema:
 *           type: string
 *           example: "2026-05-10T10:00:00"
 *       - in: query
 *         name: fechaHasta
 *         required: false
 *         schema:
 *           type: string
 *           example: "2026-05-10T10:00:00"
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *       - in: query
 *         name: ordenCampo
 *         required: false
 *         schema:
 *           type: string
 *           example: fechaHora
 *       - in: query
 *         name: ordenDireccion
 *         required: false
 *         schema:
 *           type: string
 *           enum: ["asc", "desc"]
 *       - in: query
 *         name: pacienteId
 *         required: false
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Turnos obtenidos exitosamente
 */

/**
 * @swagger
 * /turnos/medico/{id}:
 *   get:
 *     summary: Obtener los turnos por medico
 *     tags: [Turnos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Turnos de medico obtenidos exitosamente
 */

/**
 * @swagger
 * /turnos/paciente/{id}/historial:
 *   get:
 *     summary: Obtener el historial de un paciente
 *     tags: [Turnos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Historial de paciente obtenidos exitosamente
 */

/**
 * @swagger
 * /turnos/{id}/reservar:
 *   patch:
 *     summary: Reservar turno
 *     tags: [Turnos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *              - pacienteId
 *             properties:
 *              pacienteId:
 *                  type: string
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Turno modificado exitosamente
 *       '400':
 *         description: Datos inválidos
 *       '404':
 *         description: Turno no encontrado
 *       '409':
 *         description: El turno no está disponible
 */

/**
 * @swagger
 * /turnos/{id}/cancelar-paciente:
 *   patch:
 *     summary: Cancelar turno - Paciente
 *     tags: [Turnos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *              - motivo
 *             properties:
 *              motivo:
 *                  type: string
 *              pacienteId:
 *                  type: string
 *     parameters:
 *      - in: path
 *        name: id
 *        required: true
 *        schema:
 *          type: string
 *     responses:
 *       '200':
 *         description: Turno cancelado exitosamente
 *       '400':
 *         description: Datos inválidos
 *       '404':
 *         description: Turno no encontrado
 *       '422':
 *         description: Operación no permitida en el estado actual del turno
 */

/**
 * @swagger
 * /turnos/{id}/cancelar-medico:
 *   patch:
 *     summary: Cancelar turno - Medico
 *     tags: [Turnos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *              - motivo
 *             properties:
 *              motivo:
 *                  type: string
 *              medicoId:
 *                  type: string
 *     parameters:
 *      - in: path
 *        name: id
 *        required: true
 *        schema:
 *          type: string
 *     responses:
 *       '200':
 *         description: Turno cancelado exitosamente
 *       '400':
 *         description: Datos inválidos
 *       '404':
 *         description: Turno no encontrado
 *       '422':
 *         description: Operación no permitida en el estado actual del turno
 */

/**
 * @swagger
 * /turnos/{id}/realizado:
 *   patch:
 *     summary: Marca un turno como realizado
 *     tags: [Turnos]
 *     requestBody:
 *      required: true
 *      content:
 *          application/json:
 *              schema:
 *                  type: object
 *                  required:
 *                   - medicoId
 *                  properties:
 *                   medicoId:
 *                    type: string
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Turno marcado como realizado exitosamente
 *       '404':
 *         description: Turno no encontrado
 *       '422':
 *         description: El turno no pertenece a este médico o no puede marcarse como realizado
 */

/**
 * @swagger
 * /turnos/{id}/propuesta-cambio:
 *   patch:
 *     summary: Proponer cambio de turno
 *     tags: [Turnos]
 *     requestBody:
 *      required: true
 *      content:
 *          application/json:
 *              schema:
 *                  type: object
 *                  required:
 *                   - nuevaFechaHora
 *                  properties:
 *                   nuevaFechaHora:
 *                    type: string
 *                    format: date-time
 *                    example: "2026-05-10T15:30:00.959Z"
 *                   propuestoPor:
 *                      type: string
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Turno marcado como realizado exitosamente
 *       '400':
 *         description: La nueva fechaHora es obligatoria
 *       '404':
 *         description: Turno no encontrado
 *       '409':
 *         description: Ya existe una propuesta de cambio pendiente
 *       '422':
 *          description: No se puede proponer cambio en el estado actual del turno
 */

/**
 * @swagger
 * /turnos/{id}/responder-cambio:
 *   patch:
 *     summary: Responder ante un cambio
 *     tags: [Turnos]
 *     requestBody:
 *      required: true
 *      content:
 *          application/json:
 *              schema:
 *                  type: object
 *                  required:
 *                   - aceptar
 *                  properties:
 *                   aceptar:
 *                      type:  boolean
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Turno marcado como realizado exitosamente
 *       '404':
 *         description: Turno no encontrado
 *       '422':
 *         description: No hay propuesta de cambio pendiente
 */

/**
 * @swagger
 * /turnos/{id}/cambiar:
 *   patch:
 *     summary: Cambiar turno actual por otro slot disponible del mismo médico
 *     tags: [Turnos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del turno actual a cancelar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - pacienteId
 *               - nuevoTurnoId
 *               - motivo
 *             properties:
 *               pacienteId:
 *                 type: string
 *               nuevoTurnoId:
 *                 type: string
 *                 description: ID del turno disponible al que se quiere cambiar
 *               motivo:
 *                 type: string
 *     responses:
 *       '200':
 *         description: Turno cambiado exitosamente
 *       '400':
 *         description: Faltan campos obligatorios
 *       '404':
 *         description: Turno no encontrado
 *       '409':
 *         description: El nuevo turno no está disponible
 *       '422':
 *         description: Validación fallida (anticipación, médico distinto, estado inválido)
 */
