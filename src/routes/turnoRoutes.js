const express = require("express");
const router = express.Router();
const controller = require("../controllers/turnoController");

router.get("/", controller.getTurnos);
router.post("/", controller.createTurno);
router.delete("/:id", controller.deleteTurno);

module.exports = router;