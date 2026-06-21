const express = require("express");
const {
  saveAnalyticsSnapshot,
  saveCongestionHistory,
  getHistory
} = require("../controllers/historyController");

const router = express.Router();

router.get("/", getHistory);
router.post("/analytics", saveAnalyticsSnapshot);
router.post("/congestion", saveCongestionHistory);

module.exports = router;