const express = require("express");
const router  = express.Router();
const controller  = require("../controllers/turnoController");

router.get("/", controller.getTurnos);
router.get("/buscar", controller.buscarTurnos);
router.get("/medico/:medicoId", controller.getTurnosByMedico);
router.get("/paciente/:pacienteId/historial", controller.getHistorialPaciente);
router.get("/:id", controller.getTurnoById);
router.post("/", controller.crearTurnoDisponible);
router.patch("/:id/reservar", controller.reservarTurno);
router.patch("/:id/cancelar-paciente", controller.cancelarTurnoPaciente);
router.patch("/:id/cancelar-medico", controller.cancelarTurnoMedico);
router.patch("/:id/realizado", controller.marcarRealizado);
router.patch("/:id/propuesta-cambio", controller.proponerCambioFecha);
router.patch("/:id/responder-cambio", controller.responderPropuestaCambio);

module.exports = router;

/**
 * @swagger
 * /turnos/:
 *   get:
 *     summary: Obtiene todos los turnos
 *     tags: [Turnos]
 *     responses:
 *       '200':
 *         description: Turno obtenido exitosamente
 *       '400':
 *         description: Datos inválidos
 */

/**
 * @swagger
 * /turnos/{id}:
 *   get:
 *     summary: Obtener una obra social por id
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