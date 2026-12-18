import React from "react";
import { motion } from "framer-motion";
import { Box, Button, Card, CardContent, Stack, Typography, useTheme } from "@mui/material";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import CandlestickChartIcon from "@mui/icons-material/CandlestickChart";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import AnalyticsRoundedIcon from "@mui/icons-material/AnalyticsRounded";
import News from "../../components/News/News";
import MarketOverview from "../../components/TopGainersLosers/MarketOverview";

const Home = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const userInfo = useSelector((state) => state.user.userInfo);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      style={{ width: "100%", maxWidth: "100%", minWidth: 0 }}
    >
      <Card
        sx={{
          mb: 3,
          background:
            theme.palette.mode === "dark"
              ? "linear-gradient(135deg, rgba(124,92,250,0.18) 0%, rgba(56,189,248,0.08) 60%, rgba(17,20,32,0.95) 100%)"
              : "linear-gradient(135deg, rgba(99,68,224,0.10) 0%, rgba(56,189,248,0.08) 60%, #ffffff 100%)",
          border: `1px solid ${theme.palette.primary.main}33`,
        }}
      >
        <CardContent
          sx={{
            p: { xs: 2.5, sm: 3.5 },
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            alignItems: { xs: "flex-start", md: "center" },
            justifyContent: "space-between",
            gap: 2.5,
          }}
        >
          <Box>
            <Typography variant="h2" sx={{ fontSize: { xs: "1.45rem", sm: "1.85rem" }, mb: 0.5 }}>
              Welcome back{userInfo?.name ? `, ${userInfo.name.split(" ")[0]}` : ""}
            </Typography>

            <Typography variant="body1" color="text.secondary">
              Track live market movers, read financial headlines, and practice zero-risk trades.
            </Typography>

          </Box>

          <Stack direction="row" flexWrap="wrap" gap={1.25}>
            <Button
              variant="contained"
              startIcon={<CandlestickChartIcon />}
              onClick={() => navigate("/dashboard/trade")}
              sx={{
                background: "linear-gradient(135deg, #7c5cfa, #4f46e5)",
                px: 2.25,
                py: 1,
              }}
            >
              Trade Now
            </Button>

            <Button
              variant="outlined"
              startIcon={<EmojiEventsIcon />}
              onClick={() => navigate("/dashboard/earn-points")}
              sx={{ borderColor: theme.palette.divider }}
            >
              Take AI Quiz
            </Button>

            <Button
              variant="outlined"
              startIcon={<AnalyticsRoundedIcon />}
              onClick={() => navigate("/dashboard/portfolio")}
              sx={{ borderColor: theme.palette.divider }}
            >
              Portfolio
            </Button>

          </Stack>

        </CardContent>

      </Card>

      <Box sx={{ width: "100%", minWidth: 0, mb: 4 }}>
        <MarketOverview />
      </Box>

      <Box sx={{ width: "100%", minWidth: 0 }}>
        <News />
      </Box>

    </motion.div>

  );
};

export default Home;
