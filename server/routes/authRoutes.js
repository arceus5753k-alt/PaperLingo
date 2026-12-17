const express = require("express");

const {
    registerUser,
    verifyEmail,
    resendVerificationOTP,
    loginUser,
    forgotPassword,
    verifyResetOTP,
    resetPassword,
} = require("../controllers/authController");

const {
    getProfile,
    updateProfile,
} = require("../controllers/profileController");

const { protect } = require("../middleware/authMiddleware");

const { rateLimit } = require("../utils/rateLimit");

const router = express.Router();

const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 30 });

router.post("/register", authLimit, registerUser);
router.post("/verify-email", authLimit, verifyEmail);
router.post("/resend-verification", authLimit, resendVerificationOTP);
router.post("/login", authLimit, loginUser);

router.post("/forgot-password", authLimit, forgotPassword);
router.post("/verify-reset-otp", authLimit, verifyResetOTP);
router.post("/reset-password", authLimit, resetPassword);

router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);

module.exports = router;