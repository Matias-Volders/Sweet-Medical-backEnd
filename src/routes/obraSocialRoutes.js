const express    = require("express");
const router     = express.Router();
const controller = require("../controllers/obraSocialController");

// ─── ObraSocial ───────────────────────────────────────────────────────────────
router.get("/",    controller.getObrasSociales);
router.get("/:id", controller.getObraSocialById);
router.post("/",   controller.createObraSocial);

// ─── Planes de una obra social ────────────────────────────────────────────────
router.get("/:id/planes",             controller.getPlanesByObraSocial);
router.get("/:id/planes/:planId",     controller.getPlanById);
router.post("/:id/planes",            controller.createPlan);
router.patch("/:id/planes/:planId",   controller.updatePlan);

module.exports = router;


/**
 * @swagger
 * /obras-sociales:
 *   post:
 *     summary: Crea una nueva obra social
 *     tags: [Obras-Sociales]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *             properties:
 *               nombre:
 *                 type: string
 *     responses:
 *       '201':
 *         description: Obra social creada exitosamente
 *       '400':
 *         description: Datos inválidos
 */

/**
 * @swagger
 * /obras-sociales:
 *   get:
 *     summary: Obtiene todas las obras sociales
 *     tags: [Obras-Sociales]
 *     responses:
 *       '200':
 *         description: Obra social obtenida exitosamente
 *       '400':
 *         description: Datos inválidos
 */

    /**
     * @swagger
     * /obras-sociales/{id}:
     *   get:
     *     summary: Obtener una obra social por id
     *     tags: [Obras-Sociales]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       '200':
     *         description: Obra social obtenida exitosamente
     *       '404':
     *         description: Obra social no encontrada
     */