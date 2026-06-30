const express = require("express");
const router = express.Router();
const controller = require("../controllers/disponibilidadController");

router.get("/", controller.getDisponibilidades);
router.get("/medico/:id", controller.getDisponibilidadByMedico);
router.get("/:id", controller.getDisponibilidadById);
router.post("/", controller.createDisponibilidad);
router.delete("/:id", controller.deleteDisponibilidad);
router.patch("/:id", controller.updateDisponibilidad);

module.exports = router;

/**
 * @swagger
 * /disponibilidades:
 *   post:
 *     summary: Crea una nueva disponibilidad
 *     tags: [Disponibilidades]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - medicoId
 *               - servicioId
 *               - diaSemana
 *               - horaDesde
 *               - horaHasta
 *             properties:
 *               medicoId:
 *                 type: string
 *               servicioId:
 *                  type: string
 *               diaSemana:
 *                  type: string
 *               horaDesde:
 *                  type: string
 *                  example: "10:00"
 *               horaHasta:
 *                  type: string
 *                  example: "10:30"
 *     responses:
 *       '201':
 *         description: Disponibilidad creada exitosamente
 *       '400':
 *         description: Datos inválidos
 *       '409':
 *         description: Disponibilidad superpuesta
 */

/**
 * @swagger
 * /disponibilidades:
 *   get:
 *     summary: Obtiene todas las disponibilidades
 *     tags: [Disponibilidades]
 *     responses:
 *       '200':
 *         description: Disponibilidades obtenidas exitosamente
 */

/**
 * @swagger
 * /disponibilidades/{id}:
 *   get:
 *     summary: Obtener una disponibildiad por id
 *     tags: [Disponibilidades]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Disponibilidad obtenida exitosamente
 *       '404':
 *         description: Disponibilidad no encontrada
 */

/**
 * @swagger
 * /disponibilidades/medico/{id}:
 *   get:
 *     summary: Obtener disponibilidad por medico
 *     tags: [Disponibilidades]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Disponibilidades del medico obtenidas exitosamente
 *       '404':
 *         description: Medico no encontrado
 */

/**
 * @swagger
 * /disponibilidades/{id}:
 *   delete:
 *     summary: Eliminar disponibilidad
 *     tags: [Disponibilidades]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Disponibilidad eliminada exitosamente
 *       '404':
 *         description: Disponibilidad no encontrada
 */

/**
 * @swagger
 * /disponibilidades/{id}:
 *   patch:
 *     summary: Modificar disponibilidad
 *     tags: [Disponibilidades]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               medicoId:
 *                 type: string
 *               servicioId:
 *                  type: string
 *               diaSemana:
 *                  type: string
 *               horaDesde:
 *                  type: string
 *                  example: "10:00"
 *               horaHasta:
 *                  type: string
 *                  example: "10:30"
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Disponibilidad modificada exitosamente
 *       '400':
 *         description: Datos inválidos
 *       '404':
 *         description: Disponibilidad no encontrada
 *       '409':
 *         description: Disponibilidad superpuesta para ese médico
 */