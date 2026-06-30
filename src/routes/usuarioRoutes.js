const express = require("express");
const router = express.Router();
const controller = require("../controllers/usuarioController");
const { verificarToken } = require("../middlewares/authHandler")

router.get("/", verificarToken, controller.getUsuarios);
router.get("/:id", verificarToken, controller.getUsuarioById);
router.patch("/:id", verificarToken, controller.modificarUsuario);
router.post("/login", controller.login);
router.post("/", controller.crearUsuario);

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
 *       '401':
 *         description: Credenciales inválidas
 */

/**
 * @swagger
 * /usuarios:
 *   get:
 *     summary: Obtener todos los usuarios
 *     tags: [Usuarios]
 *     responses:
 *       '200':
 *         description: Lista de usuarios
 */

/**
 * @swagger
 * /usuarios/{id}:
 *   get:
 *     summary: Obtener usuario por ID
 *     tags: [Usuarios]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Usuario encontrado
 *       '404':
 *         description: Usuario no encontrado
 */