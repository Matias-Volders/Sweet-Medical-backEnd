const express = require("express");
const router = express.Router();
const controller = require("../controllers/turnoController");

router.get("/", controller.getTurnos);
router.get("/medico/:id", controller.getTurnoByMedico);
router.get("/:id", controller.getTurnoById);
router.post("/", controller.createTurno);
router.patch("/:id", controller.updateTurno);
router.delete("/:id", controller.cancelarTurno);

module.exports = router;