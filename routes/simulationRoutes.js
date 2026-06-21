const express = require("express");

const {
  startSimulation,
  pauseSimulation,
  resetSimulation,
  getSimulationState,
  setWeather
} = require("../controllers/simulationController");

const router = express.Router();

router.get("/state", getSimulationState);

router.get("/start", startSimulation);
router.get("/pause", pauseSimulation);
router.get("/reset", resetSimulation);

router.post("/start", startSimulation);
router.post("/pause", pauseSimulation);
router.post("/reset", resetSimulation);

router.post("/weather", setWeather);

module.exports = router;