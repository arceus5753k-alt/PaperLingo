const express = require("express");

const {
    generateQuizQuestions,
    convertPoints,
    getUserQuizInfo,
} = require("../controllers/quizController");

const { protect } = require("../middleware/authMiddleware");
const { rateLimit } = require("../utils/rateLimit");

const router = express.Router();

const quizLimit = rateLimit({ windowMs: 60 * 1000, max: 20, keyOf: (req) => req.user._id });

router.get("/questions", protect, quizLimit, generateQuizQuestions);

router.put("/convert-points", protect, convertPoints);

router.get("/get-points", protect, getUserQuizInfo);

module.exports = router;