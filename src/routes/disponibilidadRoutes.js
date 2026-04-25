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
