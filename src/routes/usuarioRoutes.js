const express = require("express");
const router = express.Router();
const controller = require("../controllers/usuarioController");

router.get("/", controller.getUsuarios);
router.get("/:id", controller.getUsuarioById);
router.post("/", controller.crearUsuario);
router.post("/login", controller.login);

module.exports = router;

/**
 * @swagger
 * /usuarios/login:
 *   post:
 *     summary: Login simple de usuario
 *     tags: [Usuarios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       '200':
 *         description: Login exitoso
 *       '400':
 *         description: Credenciales inválidas
 */
