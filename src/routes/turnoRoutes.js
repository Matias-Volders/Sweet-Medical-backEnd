const express = require("express");
const router  = express.Router();
const controller  = require("../controllers/turnoController");


router.get("/", controller.getTurnos);
router.get("/buscar", controller.buscarTurnos);
router.get("/medico/:medicoId", controller.getTurnosByMedico);
router.get("/paciente/:pacienteId/historial", controller.getHistorialPaciente);
router.get("/:id", controller.getTurnoById);
router.post("/", controller.crearTurnoDisponible);
router.patch("/:id/reservar", controller.reservarTurno);
router.patch("/:id/cancelar-paciente", controller.cancelarTurnoPaciente);
router.patch("/:id/cancelar-medico", controller.cancelarTurnoMedico);
router.patch("/:id/realizado", controller.marcarRealizado);
router.patch("/:id/propuesta-cambio", controller.proponerCambioFecha);
router.patch("/:id/responder-cambio", controller.responderPropuestaCambio);

module.exports = router;