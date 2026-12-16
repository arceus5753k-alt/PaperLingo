const express = require("express");
const {
    generateChatResponse,
} = require("../controllers/chatController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, generateChatResponse);

module.exports = router;
