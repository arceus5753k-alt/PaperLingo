import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Grid,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import {
  ArrowBack,
  ShowChart,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import { registerUser } from "../../api/auth";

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
  maxWidth: 480,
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

function SignUp() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    age: "",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await registerUser({
        ...formData,
        age: Number(formData.age),
      });

      const normalizedEmail = formData.email.trim().toLowerCase();
      sessionStorage.setItem("pendingVerifyEmail", normalizedEmail);
      navigate("/verify-otp", {
        state: {
          email: normalizedEmail,
        },
      });
    } catch (err) {
      setError(err.message || "Could not register user. Please try again.");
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
          Create your account
        </Typography>

        <Typography sx={{ color: "#94a3b8", fontSize: 14, mb: 3 }}>
          Claim $10,000 in virtual cash and start paper trading risk-free.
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
            label="Full name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            fullWidth
            disabled={loading}
            sx={inputStyle}
          />

          <Grid container spacing={2}>
            <Grid item xs={12} sm={7}>
              <TextField
                label="Username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                fullWidth
                disabled={loading}
                sx={inputStyle}
              />

            </Grid>

            <Grid item xs={12} sm={5}>
              <TextField
                label="Age"
                name="age"
                type="number"
                value={formData.age}
                onChange={handleChange}
                required
                fullWidth
                inputProps={{ min: 1, max: 120 }}
                disabled={loading}
                sx={inputStyle}
              />

            </Grid>

          </Grid>

          <TextField
            label="Email address"
            name="email"
            type="email"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
            required
            fullWidth
            disabled={loading}
            sx={inputStyle}
          />

          <TextField
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            value={formData.password}
            onChange={handleChange}
            required
            fullWidth
            inputProps={{ minLength: 6 }}
            helperText="Minimum 6 characters"
            FormHelperTextProps={{ sx: { color: "#94a3b8" } }}
            disabled={loading}
            sx={inputStyle}
            InputProps={{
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
            {loading ? (
              <CircularProgress size={22} color="inherit" />
            ) : (
              "Create Free Account"
            )}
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
          Already have an account?{" "}
          <Link
            to="/signin"
            style={{ color: "#c4b5fd", fontWeight: 700, textDecoration: "none" }}
          >
            Sign in
          </Link>

        </Typography>

      </Box>

    </Box>

  );
}

export default SignUp;
