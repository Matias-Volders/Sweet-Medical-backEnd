const express = require("express");
const controller = require("../controllers/pacienteController");

const router = express.Router();

router.get("/", controller.getPacientes);
router.get("/:id", controller.getPacienteById);
router.post("/", controller.createPaciente);
router.patch("/:id", controller.updatePaciente);
router.delete("/:id", controller.deletePaciente);

module.exports = router;