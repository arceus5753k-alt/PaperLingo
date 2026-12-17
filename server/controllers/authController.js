const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const User = require("../models/user");
const { sendOTPEmail } = require("../utils/sendEmail");

const MAX_OTP_ATTEMPTS = 5;
const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;

function generateOTP() {
  return crypto.randomInt(100000, 1000000).toString();
}

function generateToken(user) {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      username: user.username,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// True if a code was sent for this account in the last 30 seconds.
function sentRecently(expires) {
  return Boolean(expires) && Date.now() < expires.getTime() - OTP_TTL_MS + RESEND_COOLDOWN_MS;
}

// type is "verify" or "reset"
function otpFields(type) {
  const prefix = type === "verify" ? "verificationOTP" : "resetOTP";
  return { code: prefix, expires: `${prefix}Expires`, attempts: `${prefix}Attempts` };
}

// Saves a new code and emails it. If the email fails, the code is cleared
// so the user can retry immediately.
async function issueOTP(user, type) {
  const fields = otpFields(type);
  const otp = generateOTP();

  user[fields.code] = otp;
  user[fields.expires] = new Date(Date.now() + OTP_TTL_MS);
  user[fields.attempts] = 0;
  await user.save();

  try {
    await sendOTPEmail(user.email, otp, type);
  } catch (error) {
    user[fields.code] = null;
    user[fields.expires] = null;
    await user.save();
    throw error;
  }
}

// Counts the attempt in a single database operation, so parallel requests
// cannot get more than MAX_OTP_ATTEMPTS guesses. Returns the user or null.
async function checkOTP(email, otp, type) {
  const fields = otpFields(type);

  const user = await User.findOneAndUpdate(
    {
      email,
      [fields.code]: { $ne: null },
      [fields.expires]: { $gt: new Date() },
      [fields.attempts]: { $not: { $gte: MAX_OTP_ATTEMPTS } },
    },
    { $inc: { [fields.attempts]: 1 } },
    { new: true }
  );

  return user && user[fields.code] === String(otp).trim() ? user : null;
}

const INVALID_CODE_MESSAGE =
  "Invalid or expired code. After 5 wrong tries, request a new one.";

const registerUser = async (req, res) => {
  try {
    const { name, username, age, email, password } = req.body;

    if (!name || !username || !age || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        message: "Password must contain at least 6 characters",
      });
    }

    const parsedAge = Number(age);
    if (!Number.isInteger(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      return res.status(400).json({ message: "Please enter a valid age (1-120)" });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }

    const cleanUsername = String(username).trim();
    if (!cleanUsername) {
      return res.status(400).json({ message: "Username is required" });
    }

    const existingEmail = await User.findOne({ email: normalizedEmail });

    if (existingEmail && existingEmail.isVerified) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const usernameOwner = await User.findOne({ username: cleanUsername });

    if (usernameOwner && usernameOwner.email !== normalizedEmail) {
      // Free a username held by a signup that was never verified.
      const abandoned =
        !usernameOwner.isVerified &&
        usernameOwner.verificationOTPExpires &&
        usernameOwner.verificationOTPExpires < new Date();

      if (!abandoned) {
        return res.status(400).json({ message: "Username already exists" });
      }

      await User.deleteOne({ _id: usernameOwner._id, isVerified: false });
    }

    const details = {
      name: String(name).trim(),
      username: cleanUsername,
      age: parsedAge,
      password: await bcrypt.hash(password, 10),
    };

    // An unverified account is updated with the latest details and password.
    const isNewUser = !existingEmail;
    const user =
      existingEmail ||
      new User({ email: normalizedEmail, isVerified: false });

    user.set(details);

    if (sentRecently(user.verificationOTPExpires)) {
      await user.save();
    } else {
      try {
        await issueOTP(user, "verify");
      } catch (mailError) {
        // Avoid leaving orphan unverified users if the initial email fails.
        if (isNewUser && user._id) {
          await User.deleteOne({ _id: user._id, isVerified: false }).catch(() => {});
        }
        throw mailError;
      }
    }

    return res.status(existingEmail ? 200 : 201).json({
      message: "OTP sent to your email.",
      requiresVerification: true,
      email: normalizedEmail,
    });
  } catch (error) {
    console.error("Registration error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email or username is already registered.",
      });
    }

    if (error.code === "EMAIL_IP_BLOCKED" || error.code === "EMAIL_SEND_FAILED") {
      return res.status(503).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Could not register user. Please try again.",
    });
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const user = await checkOTP(email.toLowerCase().trim(), otp, "verify");

    if (!user) {
      return res.status(400).json({ message: INVALID_CODE_MESSAGE });
    }

    user.isVerified = true;
    user.verificationOTP = null;
    user.verificationOTPExpires = null;
    user.verificationOTPAttempts = 0;
    await user.save();

    return res.status(200).json({ message: "Email verified successfully" });
  } catch (error) {
    console.error("Verify email error:", error);
    return res.status(500).json({ message: "Could not verify email" });
  }
};

const resendVerificationOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: "Email is already verified" });
    }

    if (sentRecently(user.verificationOTPExpires)) {
      return res.status(429).json({
        message: "Please wait 30 seconds before requesting a new code.",
      });
    }

    await issueOTP(user, "verify");

    return res.status(200).json({ message: "New OTP sent successfully" });
  } catch (error) {
    console.error("Resend OTP error:", error);
    if (error.code === "EMAIL_IP_BLOCKED" || error.code === "EMAIL_SEND_FAILED") {
      return res.status(503).json({ message: error.message });
    }
    return res.status(500).json({ message: "Could not send OTP" });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        message: "Please verify your email before logging in",
        requiresVerification: true,
        email: user.email,
      });
    }

    const passwordCorrect = await bcrypt.compare(password, user.password);

    if (!passwordCorrect) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        age: user.age,
        email: user.email,
        avatar: user.avatar,
        balance: user.balance,
        points: user.points,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Could not login" });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (user && user.isVerified && !sentRecently(user.resetOTPExpires)) {
      await issueOTP(user, "reset");
    }

    return res.status(200).json({
      message: "If an account exists for this email, a reset code has been sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    if (error.code === "EMAIL_IP_BLOCKED" || error.code === "EMAIL_SEND_FAILED") {
      return res.status(503).json({ message: error.message });
    }
    return res.status(500).json({ message: "Could not send reset OTP" });
  }
};

const verifyResetOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const user = await checkOTP(email.toLowerCase().trim(), otp, "reset");

    if (!user) {
      return res.status(400).json({ message: INVALID_CODE_MESSAGE });
    }

    user.resetOTP = null;
    user.resetOTPExpires = null;
    user.resetOTPAttempts = 0;
    await user.save();

    const resetToken = jwt.sign(
      {
        id: user._id,
        purpose: "password-reset",
        fp: user.password.slice(-12),
      },
      process.env.JWT_SECRET,
      { expiresIn: "10m" }
    );

    return res.status(200).json({ message: "Code verified", resetToken });
  } catch (error) {
    console.error("Verify reset OTP error:", error);
    return res.status(500).json({ message: "Could not verify code" });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { resetToken, newPassword } = req.body;

    if (!resetToken || !newPassword) {
      return res.status(400).json({
        message: "Reset token and new password are required",
      });
    }

    if (typeof newPassword !== "string" || newPassword.length < 6) {
      return res.status(400).json({
        message: "Password must contain at least 6 characters",
      });
    }

    const expired = () =>
      res.status(400).json({
        message: "Reset session expired. Please start again.",
      });

    let payload;
    try {
      payload = jwt.verify(resetToken, process.env.JWT_SECRET);
    } catch {
      return expired();
    }

    if (payload.purpose !== "password-reset") {
      return expired();
    }

    const user = await User.findById(payload.id);

    if (!user || user.password.slice(-12) !== payload.fp) {
      return expired();
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.passwordChangedAt = new Date();
    await user.save();

    return res.status(200).json({ message: "Password reset successfully" });
  } catch (error) {
    console.error("Reset password error:", error);
    return res.status(500).json({ message: "Could not reset password" });
  }
};

module.exports = {
  registerUser,
  verifyEmail,
  resendVerificationOTP,
  loginUser,
  forgotPassword,
  verifyResetOTP,
  resetPassword,
};
