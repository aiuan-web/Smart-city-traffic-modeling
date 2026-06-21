const { run } = require("../db/database");

let simulationState = {
  running: false,
  startedAt: null,
  tick: 0,
  weather: "clear",

  stats: {
    totalVehicles: 40,
    movingVehicles: 32,
    stoppedVehicles: 8,
    averageSpeed: 24,
    aiInterventions: 0
  },

  updatedAt: Date.now()
};

let simulationInterval = null;
let lastDbSaveTick = 0;

const intersections = ["A1", "A2", "A3", "A4", "B1", "B2", "B3", "B4", "C1", "C2", "C3", "C4"];

function random(min, max) {
  return Math.random() * (max - min) + min;
}

function getCongestionLevel(avgSpeed, stoppedVehicles) {
  if (avgSpeed < 10 || stoppedVehicles >= 12) return "high";
  if (avgSpeed < 25 || stoppedVehicles >= 6) return "medium";
  return "low";
}

function buildIntersectionRows() {
  const avgSpeed = simulationState.stats.averageSpeed;
  const stopped = simulationState.stats.stoppedVehicles;
  const weather = simulationState.weather;

  return intersections.map((code, index) => {
    const queue = index % 3 === 0
      ? Math.min(stopped, 8)
      : Math.max(0, Math.floor(stopped / 3) - (index % 2));

    const vehicleCount = Math.max(0, Math.round(simulationState.stats.totalVehicles / 12 + index % 4));

    return {
      code,
      vehicleCount,
      averageSpeed: avgSpeed,
      queueLength: queue,
      congestionLevel: getCongestionLevel(avgSpeed, queue),
      weather
    };
  });
}

async function saveLiveStateToDatabase() {
  try {
    const stats = simulationState.stats;
    const congestionLevel = getCongestionLevel(stats.averageSpeed, stats.stoppedVehicles);

    await run(
      `INSERT INTO analytics_snapshots 
       (total_vehicles, moving_vehicles, stopped_vehicles, average_speed, congestion_level, weather, ai_interventions)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        stats.totalVehicles,
        stats.movingVehicles,
        stats.stoppedVehicles,
        stats.averageSpeed,
        congestionLevel,
        simulationState.weather,
        stats.aiInterventions
      ]
    );

    const rows = buildIntersectionRows();

    for (const row of rows) {
      await run(
        `INSERT INTO congestion_history
         (intersection_code, vehicle_count, average_speed, queue_length, congestion_level, weather)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          row.code,
          row.vehicleCount,
          row.averageSpeed,
          row.queueLength,
          row.congestionLevel,
          row.weather
        ]
      );
    }
    await run(`
  DELETE FROM analytics_snapshots
  WHERE id NOT IN (
    SELECT id FROM analytics_snapshots
    ORDER BY id DESC
    LIMIT 300
  )
`);

await run(`
  DELETE FROM congestion_history
  WHERE id NOT IN (
    SELECT id FROM congestion_history
    ORDER BY id DESC
    LIMIT 500
  )
`);
  } catch (error) {
    console.error("Backend simulation DB save error:", error.message);
  }
}

function updateSimulation() {
  simulationState.tick += 1;

  const weatherImpact = simulationState.weather === "rain" ? 0.68 : 1;

  const movingVehicles = Math.floor(random(18, 38));
  const stoppedVehicles = Math.floor(random(2, 16));

  simulationState.stats.totalVehicles = movingVehicles + stoppedVehicles;
  simulationState.stats.movingVehicles = movingVehicles;
  simulationState.stats.stoppedVehicles = stoppedVehicles;
  simulationState.stats.averageSpeed = Number((random(12, 42) * weatherImpact).toFixed(1));

  if (Math.random() > 0.72) {
    simulationState.stats.aiInterventions += 1;
  }

  simulationState.updatedAt = Date.now();

  if (simulationState.tick - lastDbSaveTick >= 5) {
    lastDbSaveTick = simulationState.tick;
    saveLiveStateToDatabase();
  }
}

function startSimulation(req, res) {
  if (simulationState.running) {
    return res.json({
      success: true,
      state: simulationState
    });
  }

  simulationState.running = true;
  simulationState.startedAt = Date.now();

  simulationInterval = setInterval(updateSimulation, 1000);

  res.json({
    success: true,
    state: simulationState
  });
}

function pauseSimulation(req, res) {
  simulationState.running = false;

  if (simulationInterval) {
    clearInterval(simulationInterval);
    simulationInterval = null;
  }

  res.json({
    success: true,
    state: simulationState
  });
}

function resetSimulation(req, res) {
  simulationState.running = false;

  if (simulationInterval) {
    clearInterval(simulationInterval);
    simulationInterval = null;
  }

  simulationState.tick = 0;
  simulationState.startedAt = null;
  lastDbSaveTick = 0;

  simulationState.stats = {
    totalVehicles: 40,
    movingVehicles: 32,
    stoppedVehicles: 8,
    averageSpeed: 24,
    aiInterventions: 0
  };

  simulationState.updatedAt = Date.now();

  res.json({
    success: true,
    state: simulationState
  });
}

function getSimulationState(req, res) {
  res.json({
    success: true,
    state: simulationState
  });
}

function setWeather(req, res) {
  const { weather } = req.body || {};

  simulationState.weather = weather === "rain" ? "rain" : "clear";
  simulationState.updatedAt = Date.now();

  res.json({
    success: true,
    state: simulationState
  });
}

module.exports = {
  startSimulation,
  pauseSimulation,
  resetSimulation,
  getSimulationState,
  setWeather
};