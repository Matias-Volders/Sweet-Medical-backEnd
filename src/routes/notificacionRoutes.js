const express    = require("express");
const router     = express.Router();
const controller = require("../controllers/notificacionController");

router.get("/usuario/:usuarioId/leidas",        controller.getLeidas);
router.get("/usuario/:usuarioId/no-leidas",     controller.getNoLeidas);
router.patch("/:usuarioId/leida",                            controller.marcarComoLeida);

// endpoint para testear 
router.post("/usuario/:usuarioId/recordatorios",        controller.generarRecordatoriosManiana);



module.exports = router;

/**
 * @swagger
 * /notificaciones/usuario/{id}/leidas:
 *   get:
 *     summary: Obtiene todos las notificaciones leidas de un usuario
 *     tags: [Notificaciones]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description:  Notificaciones leidas obtenidas exitosamente
 *       '404':
 *         description: Usuario no encontrado
 */

/**
 * @swagger
 * /notificaciones/usuario/{id}/no-leidas:
 *   get:
 *     summary: Obtiene todos las notificaciones no leidas de un usuario
 *     tags: [Notificaciones]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description:  Notificaciones no-leidas obtenidas exitosamente
 *       '404':
 *         description: Usuario no encontrado
 */

/**
 * @swagger
 * /notificaciones/{id}/leida:
 *   patch:
 *     summary: Marca una notificación como leída
 *     tags: [Notificaciones]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description:  Notificación marcada como leída exitosamente
 *       '404':
 *         description: Notificacion no encontrada
 */

/**
 * @swagger
 * /notificaciones/usuario/{id}/recordatorios:
 *   post:
 *     summary: Genera recordatorios de turnos para el día siguiente
 *     description: Genera  todos los recordatorios para  los turnos reservados por usuario para mañana.
 *     tags: [Notificaciones]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del usuario
 *     responses:
 *       '200':
 *         description: Recordatorios generados exitosamente
 *       '404':
 *         description: Usuario no encontrado
 *       '500':
 *         description: Error interno del servidor
 */