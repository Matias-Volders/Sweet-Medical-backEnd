const express = require("express")
const router = express.Router();
const controller = require("../controllers/servicioController");

router.get("/", controller.getServicios);
router.get("/:id", controller.getServicioById);
router.post("/", controller.crearServicio);
router.patch("/:id", controller.update);
router.patch("/:id/estado", controller.updateEstado)

module.exports = router;

/**
 * @swagger
 * /servicios:
 *   post:
 *     summary: Crea un nuevo servicio
 *     tags: [Servicios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - tipo
 *             properties:
 *               nombre:
 *                 type: string
 *               tipo:
 *                  type: string
 *                  enum: [ESPECIALIDAD, PRACTICA]
 *               duracionMinutos:
 *                  type: integer
 *               precioBase:
 *                  type: number
 *     responses:
 *       '201':
 *         description: Servicio creado exitosamente
 *       '400':
 *         description: Datos inválidos
 */

/**
 * @swagger
 * /servicios:
 *   get:
 *     summary: Obtiene todos los servicios
 *     tags: [Servicios]
 *     responses:
 *       '200':
 *         description: Servicios obtenidos exitosamente
 *       '404':
 *         description: Servicios no encontrados
 */

/**
 * @swagger
 * /servicios/{id}:
 *   get:
 *     summary: Obtener un servicio por id
 *     tags: [Servicios]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Servicio obtenido exitosamente
 *       '404':
 *         description: Servicio no encontrado
 */