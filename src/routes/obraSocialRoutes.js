const express    = require("express");
const router     = express.Router();
const controller = require("../controllers/obraSocialController");

// ─── ObraSocial ───────────────────────────────────────────────────────────────
router.get("/",    controller.getObrasSociales);
router.get("/:id", controller.getObraSocialById);
router.post("/",   controller.createObraSocial);

// ─── Planes de una obra social ────────────────────────────────────────────────
router.get("/:id/planes",             controller.getPlanesByObraSocial);
router.get("/:id/planes/:planId",     controller.getPlanById);
router.post("/:id/planes",            controller.createPlan);
router.patch("/:id/planes/:planId",   controller.updatePlan);

module.exports = router;