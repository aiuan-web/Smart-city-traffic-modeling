CREATE TABLE IF NOT EXISTS vehicles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    plate_number TEXT UNIQUE NOT NULL,
    vehicle_type TEXT DEFAULT 'car',
    route_label TEXT,
    current_speed REAL DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS traffic_lights (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    intersection_code TEXT UNIQUE NOT NULL,
    mode TEXT DEFAULT 'auto',
    horizontal_state TEXT DEFAULT 'green',
    vertical_state TEXT DEFAULT 'red',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS analytics_snapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    total_vehicles INTEGER DEFAULT 0,
    moving_vehicles INTEGER DEFAULT 0,
    stopped_vehicles INTEGER DEFAULT 0,
    average_speed REAL DEFAULT 0,
    congestion_level TEXT DEFAULT 'low',
    weather TEXT DEFAULT 'clear',
    ai_interventions INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS congestion_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    intersection_code TEXT NOT NULL,
    vehicle_count INTEGER DEFAULT 0,
    average_speed REAL DEFAULT 0,
    queue_length INTEGER DEFAULT 0,
    congestion_level TEXT DEFAULT 'low',
    weather TEXT DEFAULT 'clear',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_actions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action_type TEXT NOT NULL,
    target_type TEXT,
    target_id TEXT,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ai_route_changes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vehicle_plate TEXT NOT NULL,
    old_route TEXT,
    new_route TEXT,
    reason TEXT,
    weather TEXT DEFAULT 'clear',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_vehicles_plate_number
ON vehicles (plate_number);

CREATE INDEX IF NOT EXISTS idx_vehicles_is_active
ON vehicles (is_active);

CREATE INDEX IF NOT EXISTS idx_traffic_lights_intersection_code
ON traffic_lights (intersection_code);

CREATE INDEX IF NOT EXISTS idx_analytics_created_at
ON analytics_snapshots (created_at);

CREATE INDEX IF NOT EXISTS idx_congestion_created_at
ON congestion_history (created_at);

CREATE INDEX IF NOT EXISTS idx_congestion_intersection_code
ON congestion_history (intersection_code);

CREATE INDEX IF NOT EXISTS idx_user_actions_created_at
ON user_actions (created_at);

CREATE INDEX IF NOT EXISTS idx_ai_route_changes_created_at
ON ai_route_changes (created_at);