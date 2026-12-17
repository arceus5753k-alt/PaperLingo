const express = require("express");
const {
    generateChatResponse,
} = require("../controllers/chatController");

const { protect } = require("../middleware/authMiddleware");

const { rateLimit } = require("../utils/rateLimit");

const router = express.Router();

const chatLimit = rateLimit({ windowMs: 60 * 1000, max: 10, keyOf: (req) => req.user._id });

router.post("/", protect, chatLimit, generateChatResponse);

module.exports = router;
