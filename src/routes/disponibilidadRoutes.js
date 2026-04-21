const express = require("express");
const router = express.Router();
const controller = require("../controllers/disponibilidadController");

router.get("/", controller.getDisponibilidades);
router.get("/:id", controller.getDisponibilidadById);
router.post("/", controller.createDisponibilidad);
router.delete("/:id", controller.deleteDisponibilidad);

module.exports = router;
