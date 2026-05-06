const express = require("express")
const router = express.Router();
const controller = require("../controllers/servicioController");

router.get("/", controller.getServicios);
router.get("/:id", controller.getServicioById);
router.post("/", controller.crearServicio);
router.patch("/:id", controller.update);
router.patch("/:id/estado", controller.updateEstado)

module.exports = router;