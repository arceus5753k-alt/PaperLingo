import React, { useEffect, useState } from "react";
import CssBaseline from "@mui/material/CssBaseline";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Fab from "@mui/material/Fab";
import Tooltip from "@mui/material/Tooltip";
import Zoom from "@mui/material/Zoom";
import SideMenu from "../../components/Dashboard/SideMenu";
import Header from "../../components/Dashboard/Header";
import { Outlet } from "react-router-dom";
import SideMenuMobile from "../../components/Dashboard/SideMenuMobile";
import { useMediaQuery } from "@mui/material";
import { useDispatch } from "react-redux";
import { closeMobileMenu } from "../../redux/MobileMenuSlice";
import { setUser } from "../../redux/UserSlice";
import { getProfile } from "../../api/auth";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ChatBot from "../../components/ChatBot/ChatBot";

export default function Dashboard() {
  const isMobile = useMediaQuery("(max-width: 900px)");
  const dispatch = useDispatch();
  const [openChatbot, setOpenChatbot] = useState(false);

  useEffect(() => {
    if (!isMobile) {
      dispatch(closeMobileMenu());
    }
  }, [isMobile, dispatch]);

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const profile = await getProfile();
        if (active && profile) {
          dispatch(setUser(profile));
        }
      } catch (error) {
        console.error("Could not load profile for sidebar:", error.message);
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [dispatch]);

  return (
    <>
      <CssBaseline enableColorScheme />

      <Box sx={{ display: "flex", width: "100%", minHeight: "100vh" }}>
        <Box sx={{ display: { xs: "none", md: "block" }, flexShrink: 0 }}>
          <SideMenu />
        </Box>

        <Box sx={{ display: { xs: "block", md: "none" }, flexShrink: 0 }}>
          <SideMenuMobile />
        </Box>

        <Box
          component="main"
          sx={(theme) => ({
            flexGrow: 1,
            minWidth: 0,
            width: "100%",
            mt: { xs: 8, md: 9 },
            backgroundColor: theme.palette.background.default,
            overflowX: "hidden",
            boxSizing: "border-box",
          })}
        >
          <Stack
            spacing={3}
            sx={{
              alignItems: "stretch",
              width: "100%",
              maxWidth: 1400,
              mx: "auto",
              boxSizing: "border-box",
              px: { xs: 1.5, sm: 2.5, md: 3.5 },
              pb: 8,
              pt: { xs: 1.5, md: 2 },
            }}
          >
            <Header />

            <Box sx={{ width: "100%", minWidth: 0 }}>
              <Outlet />
            </Box>

          </Stack>

        </Box>

        <Tooltip title={openChatbot ? "Close AI Tutor" : "Ask PaperLingo AI"}>
          <Fab
            color="primary"
            aria-label="Toggle AI Tutor"
            onClick={() => setOpenChatbot((prev) => !prev)}
            sx={{
              position: "fixed",
              bottom: 24,
              right: 24,
              zIndex: 1250,
              background: "linear-gradient(135deg, #7c5cfa, #4f46e5)",
              color: "#fff",
              boxShadow: "0 12px 32px rgba(124, 92, 250, 0.42)",
              "&:hover": {
                transform: "scale(1.06)",
                background: "linear-gradient(135deg, #6b49f5, #4338ca)",
              },
              transition: "transform 0.2s ease",
            }}
          >
            {openChatbot ? <CloseRoundedIcon /> : <AutoAwesomeRoundedIcon />}
          </Fab>

        </Tooltip>

        <Zoom in={openChatbot} unmountOnExit>
          <Box
            sx={{
              position: "fixed",
              bottom: 92,
              right: { xs: 12, sm: 24 },
              width: { xs: "calc(100vw - 24px)", sm: 390 },
              height: { xs: "70vh", sm: 490 },
              maxHeight: "calc(100vh - 120px)",
              borderRadius: "20px",
              zIndex: 1250,
              boxShadow: "0 24px 64px rgba(0, 0, 0, 0.45)",
            }}
          >
            <ChatBot onClose={() => setOpenChatbot(false)} />

          </Box>

        </Zoom>

      </Box>

    </>

  );
}
