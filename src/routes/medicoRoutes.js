const express    = require("express");
const router     = express.Router();
const controller = require("../controllers/medicoController");
const disponibilidadController = require("../controllers/disponibilidadController");
const turnoController = require("../controllers/turnoController");
const { verificarToken } = require("../middlewares/authHandler")

router.get("/", verificarToken, controller.getMedicos);
router.get("/:medicoId/pacientes/:pacienteId/historial", verificarToken, turnoController.getHistorialPacientePorMedico);
router.get("/:id", verificarToken, controller.getMedicoById);
router.get(`/:id/disponibilidad`, verificarToken, disponibilidadController.getDisponibilidadByMedico);
router.post("/", verificarToken, controller.createMedico);
router.patch("/:id", verificarToken, controller.updateMedico);
router.delete("/:id", verificarToken, controller.deleteMedico);
router.post("/:id/servicios", verificarToken, controller.agregarServicio);
router.delete("/:id/servicios/:servicioId", verificarToken, controller.removerServicio);

module.exports = router;

/**
 * @swagger
 * /medicos:
 *   post:
 *     summary: Crea un nuevo medico
 *     tags: [Medicos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - matricula
 *               - usuario
 *             properties:
 *               nombre:
 *                 type: string
 *               matricula:
 *                  type: string
 *               usuario:
 *                  type: string
 *               sedes:
 *                  type: array
 *                  items:
 *                      type: string
 *     responses:
 *       '201':
 *         description: Medico creado exitosamente
 *       '400':
 *         description: Datos inválidos
 *       '409':
 *         description: Ya existe un médico con esa matrícula o ese usuario
 */

/**
 * @swagger
 * /medicos:
 *   get:
 *     summary: Obtiene todas los medicos
 *     tags: [Medicos]
 *     responses:
 *       '200':
 *         description: Medicos obtenidos exitosamente
 */

/**
 * @swagger
 * /medicos/{id}:
 *   get:
 *     summary: Obtener un medico por id
 *     tags: [Medicos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Medico obtenido exitosamente
 *       '404':
 *         description: Medico no encontrado
 */

/**
 * @swagger
 * /medicos/{id}/disponibilidad:
 *   get:
 *     summary: Obtener la disponibilidad de un medico
 *     tags: [Medicos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Disponibilidad de medico obtenida exitosamente
 *       '404':
 *         description: Medico no encontrado
 */

/**
 * @swagger
 * /medicos/{id}:
 *   delete:
 *     summary: Eliminar medico
 *     tags: [Medicos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '204':
 *         description: Médico eliminado exitosamente
 *       '404':
 *         description: Medico no encontrado
 */

/**
 * @swagger
 * /medicos/{id}:
 *   patch:
 *     summary: Modificar medico
 *     tags: [Medicos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *               matricula:
 *                  type: string
 *               usuario:
 *                  type: string
 *               sedes:
 *                  type: array
 *                  items:
 *                      type: string
 *               servicios:
 *                  type: string
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Medico modificado exitosamente
 *       '400':
 *         description: Datos inválidos
 *       '404':
 *         description: Medico no encontrado
 *       '409':
 *         description: Ya existe un usuario con esa matricula o con ese usuario
 */
