const express = require("express");
const controller = require("../controllers/pacienteController");
const router = express.Router();
const { verificarToken } = require("../middlewares/authHandler")

router.get("/", verificarToken, controller.getPacientes);
router.get("/:id", verificarToken, controller.getPacienteById);
router.post("/", verificarToken, controller.createPaciente);
router.patch("/:id", verificarToken, controller.updatePaciente);
router.delete("/:id", verificarToken, controller.deletePaciente);

module.exports = router;

/**
 * @swagger
 * /pacientes:
 *   post:
 *     summary: Crea un nuevo paciente
 *     tags: [Pacientes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - dni
 *               - usuario
 *             properties:
 *               nombre:
 *                 type: string
 *               dni:
 *                  type: string
 *               usuario:
 *                  type: string
 *               obraSocialId:
 *                  type: string
 *               planId:
 *                  type: string
 *     responses:
 *       '201':
 *         description: Paciente creado exitosamente
 *       '400':
 *         description: Datos inválidos
 *       '409':
 *         description: Ya existe un paciente con ese DNI o con ese usuario
 */

/**
 * @swagger
 * /pacientes:
 *   get:
 *     summary: Obtiene todos los pacientes
 *     tags: [Pacientes]
 *     responses:
 *       '200':
 *         description: Pacientes obtenidos exitosamente
 */

/**
 * @swagger
 * /pacientes/{id}:
 *   get:
 *     summary: Obtener un paciente por id
 *     tags: [Pacientes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Paciente obtenido exitosamente
 *       '404':
 *         description: Paciente no encontrado
 */

/**
 * @swagger
 * /pacientes/{id}:
 *   patch:
 *     summary: Modificar paciente
 *     tags: [Pacientes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *               dni:
 *                  type: string
 *               usuario:
 *                  type: string
 *               obraSocialId:
 *                  type: string
 *               planId:
 *                  type: string
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Paciente modificado exitosamente
 *       '400':
 *         description: Datos inválidos
 *       '404':
 *         description: Paciente no encontrado
 *       '409':
 *         description: Ya existe un usuario con ese dni o con ese usuario
 */

/**
 * @swagger
 * /pacientes/{id}:
 *   delete:
 *     summary: Eliminar paciente
 *     tags: [Pacientes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '204':
 *         description: Paciente eliminado exitosamente
 *       '404':
 *         description: Paciente no encontrado
 */