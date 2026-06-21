const { all, run } = require("../db/database");

async function saveAnalyticsSnapshot(req, res) {
  try {
    const {
      totalVehicles,
      movingVehicles,
      stoppedVehicles,
      averageSpeed,
      congestionLevel,
      weather,
      aiInterventions
    } = req.body;

    await run(
      `INSERT INTO analytics_snapshots
       (total_vehicles, moving_vehicles, stopped_vehicles, average_speed, congestion_level, weather, ai_interventions)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        totalVehicles || 0,
        movingVehicles || 0,
        stoppedVehicles || 0,
        averageSpeed || 0,
        congestionLevel || "low",
        weather || "clear",
        aiInterventions || 0
      ]
    );

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function saveCongestionHistory(req, res) {
  try {
    const { intersections, weather } = req.body;

    if (!Array.isArray(intersections)) {
      return res.status(400).json({ success: false, message: "intersections must be array" });
    }

    for (const item of intersections) {
      await run(
        `INSERT INTO congestion_history
         (intersection_code, vehicle_count, average_speed, queue_length, congestion_level, weather)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          item.code,
          item.currentLoad || 0,
          item.averageSpeed || 0,
          item.queueLength || 0,
          item.congestionLevel || "low",
          weather || "clear"
        ]
      );
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function getHistory(req, res) {
  try {
    const analytics = await all("SELECT * FROM analytics_snapshots ORDER BY id DESC LIMIT 80");
    const congestion = await all("SELECT * FROM congestion_history ORDER BY id DESC LIMIT 120");
    const actions = await all("SELECT * FROM user_actions ORDER BY id DESC LIMIT 120");

    res.json({
      success: true,
      analytics,
      congestion,
      actions
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  saveAnalyticsSnapshot,
  saveCongestionHistory,
  getHistory
};