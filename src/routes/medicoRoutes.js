const express    = require("express");
const router     = express.Router();
const controller = require("../controllers/medicoController");
const disponibilidadController = require("../controllers/disponibilidadController");

router.get("/",                          controller.getMedicos);
router.get("/:id",                       controller.getMedicoById);
router.get(`/:id/disponibilidad`,        disponibilidadController.getDisponibilidadByMedico);
router.post("/",                         controller.createMedico);
router.patch("/:id",                     controller.updateMedico);
router.delete("/:id",                    controller.deleteMedico);

module.exports = router;