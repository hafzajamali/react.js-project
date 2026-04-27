const express = require("express");
const router  = express.Router();
const { startDebate, sendMessage, scoreDebate, getHistory, getStats } = require("../controllers/debateController");
const { protect } = require("../middleware/authMiddleware");

router.post("/start",   protect, startDebate);
router.post("/message", protect, sendMessage);
router.post("/score",   protect, scoreDebate);
router.get("/history",  protect, getHistory);
router.get("/stats",    protect, getStats);

module.exports = router;
