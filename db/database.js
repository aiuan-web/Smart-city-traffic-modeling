const fs = require("fs");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const DB_DIR = __dirname;
const DB_PATH = path.join(DB_DIR, "traffic.db");
const SCHEMA_PATH = path.join(DB_DIR, "schema.sql");

let dbInstance = null;

function getDatabase() {
  if (!dbInstance) {
    dbInstance = new sqlite3.Database(DB_PATH, (error) => {
      if (error) {
        console.error("Failed to connect to SQLite database:", error.message);
      } else {
        console.log("Connected to SQLite database:", DB_PATH);
      }
    });
  }

  return dbInstance;
}

function initializeDatabase() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  const db = getDatabase();
  const schema = fs.readFileSync(SCHEMA_PATH, "utf8");

  db.serialize(() => {
    db.exec("PRAGMA foreign_keys = ON;");
    db.exec(schema, (error) => {
      if (error) {
        console.error("Failed to initialize database schema:", error.message);
      } else {
        console.log("Database schema initialized successfully.");
      }
    });
  });
}

function run(query, params = []) {
  const db = getDatabase();

  return new Promise((resolve, reject) => {
    db.run(query, params, function onRun(error) {
      if (error) {
        reject(error);
        return;
      }

      resolve({
        lastID: this.lastID,
        changes: this.changes
      });
    });
  });
}

function get(query, params = []) {
  const db = getDatabase();

  return new Promise((resolve, reject) => {
    db.get(query, params, (error, row) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(row);
    });
  });
}

function all(query, params = []) {
  const db = getDatabase();

  return new Promise((resolve, reject) => {
    db.all(query, params, (error, rows) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(rows);
    });
  });
}

module.exports = {
  getDatabase,
  initializeDatabase,
  run,
  get,
  all
};

if (require.main === module) {
  initializeDatabase();
}