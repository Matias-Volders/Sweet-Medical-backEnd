const express = require("express");
const router = express.Router();
const controller = require("../controllers/usuarioController");

router.get("/", controller.getUsuarios);
router.get("/:id", controller.getUsuarioById);
router.patch("/:id", controller.modificarUsuario);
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