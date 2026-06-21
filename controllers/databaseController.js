const { all, run } = require("../db/database");

async function getDatabaseTables(req, res) {
  try {
    const vehicles = await all("SELECT * FROM vehicles ORDER BY id DESC");
    const trafficLights = await all("SELECT * FROM traffic_lights ORDER BY id DESC");
    const analytics = await all("SELECT * FROM analytics_snapshots ORDER BY id DESC LIMIT 100");
    const congestion = await all("SELECT * FROM congestion_history ORDER BY id DESC LIMIT 100");
    const actions = await all("SELECT * FROM user_actions ORDER BY id DESC LIMIT 100");
    const routeChanges = await all("SELECT * FROM ai_route_changes ORDER BY id DESC LIMIT 100");

    res.json({
      success: true,
      tables: {
        vehicles,
        trafficLights,
        analytics,
        congestion,
        actions,
        routeChanges
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function saveVehicle(req, res) {
  try {
    const { plateNumber, vehicleType, routeLabel, currentSpeed, isActive } = req.body;

    await run(
      `INSERT INTO vehicles (plate_number, vehicle_type, route_label, current_speed, is_active)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(plate_number) DO UPDATE SET
       vehicle_type = excluded.vehicle_type,
       route_label = excluded.route_label,
       current_speed = excluded.current_speed,
       is_active = excluded.is_active`,
      [
        plateNumber,
        vehicleType || "car",
        routeLabel || "",
        Number(currentSpeed || 0),
        isActive === false ? 0 : 1
      ]
    );

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function saveTrafficLight(req, res) {
  try {
    const {
      intersectionCode,
      mode,
      horizontalState,
      verticalState
    } = req.body;

    if (!intersectionCode) {
      return res.status(400).json({
        success: false,
        message: "intersectionCode is required"
      });
    }

    await run(
      `INSERT INTO traffic_lights 
       (intersection_code, mode, horizontal_state, vertical_state, updated_at)
       VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
       ON CONFLICT(intersection_code) DO UPDATE SET
       mode = excluded.mode,
       horizontal_state = excluded.horizontal_state,
       vertical_state = excluded.vertical_state,
       updated_at = CURRENT_TIMESTAMP`,
      [
        intersectionCode,
        mode || "auto",
        horizontalState || "green",
        verticalState || "red"
      ]
    );

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

async function logUserAction(req, res) {
  try {
    const { actionType, targetType, targetId, description } = req.body;

    await run(
      `INSERT INTO user_actions (action_type, target_type, target_id, description)
       VALUES (?, ?, ?, ?)`,
      [actionType, targetType, targetId, description]
    );

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

module.exports = {
  getDatabaseTables,
  saveVehicle,
  saveTrafficLight,
  logUserAction
};