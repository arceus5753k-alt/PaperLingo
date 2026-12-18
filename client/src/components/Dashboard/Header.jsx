import React from "react";
import Box from "@mui/material/Box";
import { Chip, IconButton, Toolbar, Tooltip, Typography } from "@mui/material";
import { styled, useTheme } from "@mui/material/styles";
import MuiAppBar from "@mui/material/AppBar";
import { useDispatch, useSelector } from "react-redux";
import { toggleSidebar } from "../../redux/SidebarSlice";
import { toggleMobileMenu } from "../../redux/MobileMenuSlice";
import MenuIcon from "@mui/icons-material/Menu";
import {
  DarkModeOutlined,
  LightModeOutlined,
  ShowChart,
} from "@mui/icons-material";
import { setMode } from "../../redux/DarkModeSlice";
import { useNavigate } from "react-router-dom";

const AppBar = styled(MuiAppBar)(({ theme }) => ({
  zIndex: theme.zIndex.drawer + 1,
  backgroundColor:
    theme.palette.mode === "dark"
      ? "rgba(10, 12, 20, 0.82)"
      : "rgba(255, 255, 255, 0.85)",
  backdropFilter: "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
  color: theme.palette.text.primary,
  boxShadow: "none",
  borderBottom: `1px solid ${theme.palette.divider}`,
}));

export default function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const userInfo = useSelector((state) => state.user.userInfo);

  const handleMenuToggle = () => {
    if (window.innerWidth < 900) {
      dispatch(toggleMobileMenu());
    } else {
      dispatch(toggleSidebar());
    }
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="fixed">
        <Toolbar sx={{ justifyContent: "space-between", px: { xs: 1.5, sm: 2.5 } }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <IconButton
              size="medium"
              edge="start"
              color="inherit"
              aria-label="Toggle navigation"
              onClick={handleMenuToggle}
              sx={{
                borderRadius: 2,
                border: `1px solid ${theme.palette.divider}`,
              }}
            >
              <MenuIcon sx={{ fontSize: 22 }} />

            </IconButton>

            <Box
              onClick={() => navigate("/dashboard/home")}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                cursor: "pointer",
              }}
            >
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: "10px",
                  display: "grid",
                  placeItems: "center",
                  background: "linear-gradient(135deg, #7c5cfa, #4f46e5)",
                  color: "#fff",
                  boxShadow: "0 6px 16px rgba(124, 92, 250, 0.3)",
                }}
              >
                <ShowChart sx={{ fontSize: 19 }} />

              </Box>

              <Typography
                variant="h5"
                component="div"
                sx={{ fontWeight: 800, letterSpacing: "-0.02em" }}
              >
                PaperLingo
              </Typography>

              <Chip
                label="SIMULATOR"
                size="small"
                sx={{
                  display: { xs: "none", sm: "inline-flex" },
                  height: 22,
                  fontSize: "0.68rem",
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  bgcolor: theme.palette.primary.light,
                  color: theme.palette.primary.main,
                }}
              />

            </Box>

          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            {Number.isFinite(Number(userInfo?.balance)) && (
              <Chip
                onClick={() => navigate("/dashboard/portfolio")}
                label={`Cash: $${Number(userInfo.balance).toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`}
                size="small"
                sx={{
                  display: { xs: "none", sm: "inline-flex" },
                  fontWeight: 700,
                  fontVariantNumeric: "tabular-nums",
                  bgcolor:
                    theme.palette.mode === "dark"
                      ? "rgba(16, 185, 129, 0.14)"
                      : "rgba(5, 150, 105, 0.1)",
                  color: theme.palette.success.main,
                  border: `1px solid ${
                    theme.palette.mode === "dark"
                      ? "rgba(16, 185, 129, 0.28)"
                      : "rgba(5, 150, 105, 0.24)"
                  }`,
                }}
              />

            )}

            <Tooltip
              title={
                theme.palette.mode === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
            >
              <IconButton
                color="inherit"
                aria-label="Change theme"
                onClick={() => dispatch(setMode())}
                sx={{
                  borderRadius: 2,
                  border: `1px solid ${theme.palette.divider}`,
                }}
              >
                {theme.palette.mode === "dark" ? (
                  <LightModeOutlined sx={{ fontSize: 20 }} />

                ) : (
                  <DarkModeOutlined sx={{ fontSize: 20 }} />

                )}
              </IconButton>

            </Tooltip>

          </Box>

        </Toolbar>

      </AppBar>

    </Box>

  );
}
