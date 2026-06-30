const express = require("express")
const router = express.Router();
const controller = require("../controllers/servicioController");
const { verificarToken } = require("../middlewares/authHandler")

router.get("/", verificarToken, controller.getServicios);
router.get("/:id", verificarToken, controller.getServicioById);
router.post("/", verificarToken, controller.crearServicio);
router.patch("/:id", verificarToken, controller.update);
router.patch("/:id/estado", verificarToken, controller.updateEstado)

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
 *                  example: 5
 *               precioBase:
 *                  type: number
 *     responses:
 *       '201':
 *         description: Servicio creado exitosamente
 *       '400':
 *         description: Datos inválidos
 *       '409':
 *         description: Ya existe un recurso con esos datos
 */

/**
 * @swagger
 * /servicios:
 *   get:
 *     summary: Obtener servicios
 *     tags: [Servicios]
 *     parameters:
 *       - in: query
 *         name: tipo
 *         required: false
 *         schema:
 *           type: string
 *           enum: [ESPECIALIDAD, PRACTICA]
 *         description: Filtra por tipo de servicio. Si no se indica, devuelve todos.
 *     responses:
 *       '200':
 *         description: Lista de servicios
 *       '400':
 *         description: Tipo inválido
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

/**
 * @swagger
 * /servicios/{id}:
 *   patch:
 *     summary: Modificar servicio
 *     tags: [Servicios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *               tipo:
 *                 type: string
 *                 enum: [ESPECIALIDAD, PRACTICA]
 *               duracionMinutos:
 *                  type: integer
 *                  example: 5
 *               precioBase:
 *                  type: number
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Servicio modificado exitosamente
 *       '404':
 *         description: Servicio no encontrado
 *       '409':
 *         description: Ya existe un servicio con ese nombre y tipo
 */

/**
 * @swagger
 * /servicios/{id}/estado:
 *   patch:
 *     summary: Modificar estado de servicio
 *     tags: [Servicios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - activo
 *             properties:
 *              activo:
 *               type: boolean
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Estado del servicio modificado exitosamente
 *       '404':
 *         description: Servicio no encontrado
 */