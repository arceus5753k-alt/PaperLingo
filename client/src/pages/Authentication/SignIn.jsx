import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import {
  ArrowBack,
  EmailOutlined,
  LockOutlined,
  ShowChart,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import { setUser } from "../../redux/UserSlice";
import apiClient from "../../services/apiClient";

const pageStyle = {
  minHeight: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  padding: "24px",
  boxSizing: "border-box",
  background:
    "radial-gradient(circle at 15% 15%, rgba(124,92,250,0.22), transparent 36%), radial-gradient(circle at 85% 85%, rgba(56,189,248,0.14), transparent 34%), #070913",
};

const cardStyle = {
  width: "100%",
  maxWidth: 440,
  p: { xs: 3, sm: 4 },
  boxSizing: "border-box",
  borderRadius: "24px",
  color: "#f8fafc",
  background: "linear-gradient(155deg, rgba(19,25,46,0.95), rgba(11,15,29,0.98))",
  border: "1px solid rgba(148,163,184,0.16)",
  boxShadow: "0 28px 80px rgba(0,0,0,0.48)",
};

const inputStyle = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    color: "#f8fafc",
    backgroundColor: "rgba(255,255,255,0.035)",
    "& fieldset": { borderColor: "rgba(148,163,184,0.22)" },
    "&:hover fieldset": { borderColor: "#8b6dff" },
    "&.Mui-focused fieldset": { borderColor: "#8b6dff" },
  },
  "& .MuiInputLabel-root": { color: "#94a3b8" },
  "& .MuiInputLabel-root.Mui-focused": { color: "#c4b5fd" },
};

function SignIn() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await apiClient.post("/auth/login", {
        email: email.trim(),
        password,
      });

      const data = response.data || {};

      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      if (data.user) {
        dispatch(setUser(data.user));
      }

      navigate("/dashboard/home");
    } catch (err) {
      const data = err.response?.data || {};

      if (data.requiresVerification) {
        let resendError = "";
        try {
          await apiClient.post("/auth/resend-verification", { email: data.email });
        } catch (resendErr) {
          if (resendErr.response?.status !== 429) {
            resendError = resendErr.response?.data?.message || "";
          }
        }
        sessionStorage.setItem("pendingVerifyEmail", data.email);
        navigate("/verify-otp", {
          state: { email: data.email, initialError: resendError },
        });
        return;
      }

      setError(
        data.message ||
          (err.request && !err.response
            ? "Cannot reach the server. Please try again in a moment."
            : err.message) ||
          "Could not sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={pageStyle}>
      <Box sx={cardStyle}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 3,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: "14px",
                display: "grid",
                placeItems: "center",
                background: "linear-gradient(135deg, #7c5cfa, #4f46e5)",
                color: "#fff",
                boxShadow: "0 10px 24px rgba(124,92,250,0.3)",
              }}
            >
              <ShowChart />
            </Box>

            <Typography sx={{ fontWeight: 800, fontSize: 18 }}>
              PaperLingo
            </Typography>

          </Box>

          <Button
            component={Link}
            to="/"
            size="small"
            startIcon={<ArrowBack fontSize="small" />}
            sx={{ color: "#94a3b8", textTransform: "none" }}
          >
            Home
          </Button>

        </Box>

        <Typography
          component="h1"
          sx={{ fontSize: 30, fontWeight: 800, letterSpacing: -0.5, mb: 0.75 }}
        >
          Welcome back
        </Typography>

        <Typography sx={{ color: "#94a3b8", fontSize: 14, mb: 3 }}>
          Sign in to access your virtual portfolio and AI market tutor.
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2.5 }}>
            {error}
          </Alert>

        )}

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: "flex", flexDirection: "column", gap: 2 }}
        >
          <TextField
            id="signin-email"
            type="email"
            label="Email address"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            fullWidth
            disabled={loading}
            sx={inputStyle}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <EmailOutlined sx={{ color: "#94a3b8", fontSize: 20 }} />

                </InputAdornment>

              ),
            }}
          />

          <TextField
            id="signin-password"
            type={showPassword ? "text" : "password"}
            label="Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            fullWidth
            disabled={loading}
            sx={inputStyle}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockOutlined sx={{ color: "#94a3b8", fontSize: 20 }} />

                </InputAdornment>

              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword((prev) => !prev)}
                    edge="end"
                    sx={{ color: "#94a3b8" }}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>

                </InputAdornment>

              ),
            }}
          />

          <Box sx={{ display: "flex", justifyContent: "flex-end", mt: -0.5 }}>
            <Link
              to="/forgot-password"
              style={{
                color: "#a78bfa",
                fontSize: 13,
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Forgot password?
            </Link>

          </Box>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={loading}
            sx={{
              py: 1.5,
              mt: 0.5,
              borderRadius: "12px",
              fontWeight: 700,
              fontSize: 15,
              background: "linear-gradient(135deg, #7c5cfa, #5b3df5)",
              boxShadow: "0 10px 28px rgba(124,92,250,0.3)",
              "&:hover": {
                background: "linear-gradient(135deg, #6b49f5, #4f32e0)",
              },
            }}
          >
            {loading ? <CircularProgress size={22} color="inherit" /> : "Sign In"}
          </Button>

        </Box>

        <Typography
          sx={{
            color: "#94a3b8",
            textAlign: "center",
            mt: 3,
            fontSize: 14,
          }}
        >
          Don&apos;t have an account?{" "}
          <Link
            to="/signup"
            style={{ color: "#c4b5fd", fontWeight: 700, textDecoration: "none" }}
          >
            Create one free
          </Link>

        </Typography>

      </Box>

    </Box>

  );
}

export default SignIn;
