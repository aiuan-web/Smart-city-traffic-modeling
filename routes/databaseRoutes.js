const express = require("express");
const {
  getDatabaseTables,
  saveVehicle,
  saveTrafficLight,
  logUserAction
} = require("../controllers/databaseController");

const router = express.Router();

router.get("/", getDatabaseTables);
router.post("/vehicle", saveVehicle);
router.post("/traffic-light", saveTrafficLight);
router.post("/action", logUserAction);

module.exports = router;