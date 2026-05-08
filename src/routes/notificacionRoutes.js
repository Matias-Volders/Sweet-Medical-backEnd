const express    = require("express");
const router     = express.Router();
const controller = require("../controllers/notificacionesController");

router.get("/usuario/:usuarioId/leidas",        controller.getLeidas);
router.get("/usuario/:usuarioId/no-leidas",     controller.getNoLeidas);
router.patch("/:id/leida",                            controller.marcarComoLeida);



module.exports = router;