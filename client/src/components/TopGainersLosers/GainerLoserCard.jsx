import React from "react";
import { Card, CardContent, Typography, Chip, Box, useTheme } from "@mui/material";
import ArrowUpwardRoundedIcon from "@mui/icons-material/ArrowUpwardRounded";
import ArrowDownwardRoundedIcon from "@mui/icons-material/ArrowDownwardRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const GainerLoserCard = ({ stock, delay = 0 }) => {
  const theme = useTheme();
  const navigate = useNavigate();

  const changeNum = parseFloat(stock.change_percentage) || 0;
  const priceNum = parseFloat(stock.price) || 0;
  const isUp = changeNum > 0;
  const isDown = changeNum < 0;

  const chipColor = isUp
    ? theme.palette.success.main
    : isDown
    ? theme.palette.error.main
    : theme.palette.text.secondary;

  const chipBg = isUp
    ? "rgba(16, 185, 129, 0.14)"
    : isDown
    ? "rgba(244, 63, 94, 0.14)"
    : "rgba(148, 163, 184, 0.14)";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: Math.min(delay, 0.35) }}
    >
      <Card
        onClick={() =>
          navigate("/dashboard/trade", {
            state: { preselectSymbol: stock.ticker },
          })
        }
        sx={{
          cursor: "pointer",
          transition: "transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease",
          "&:hover": {
            transform: "translateY(-2px)",
            borderColor: theme.palette.primary.main,
          },
        }}
      >
        <CardContent
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
            py: 1.75,
            px: 2.25,
            "&:last-child": { pb: 1.75 },
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.75, minWidth: 0 }}>
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: "12px",
                display: "grid",
                placeItems: "center",
                fontWeight: 800,
                fontSize: "0.82rem",
                bgcolor: theme.palette.primary.light,
                color: theme.palette.primary.main,
                flexShrink: 0,
              }}
            >
              {String(stock.ticker || "").slice(0, 4)}
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, lineHeight: 1.2 }}
              >
                {stock.ticker}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ fontVariantNumeric: "tabular-nums" }}
              >
                ${priceNum.toFixed(2)}
                {stock.volume && Number(stock.volume) > 0
                  ? ` · Vol ${Number(stock.volume).toLocaleString()}`
                  : ""}
              </Typography>

            </Box>

          </Box>

          <Chip
            label={`${isUp ? "+" : ""}${changeNum.toFixed(2)}%`}
            icon={
              isUp ? (
                <ArrowUpwardRoundedIcon sx={{ fontSize: 16, color: `${chipColor} !important` }} />

              ) : isDown ? (
                <ArrowDownwardRoundedIcon sx={{ fontSize: 16, color: `${chipColor} !important` }} />

              ) : (
                <RemoveRoundedIcon sx={{ fontSize: 16, color: `${chipColor} !important` }} />

              )
            }
            sx={{
              fontWeight: 700,
              fontVariantNumeric: "tabular-nums",
              color: chipColor,
              bgcolor: chipBg,
              border: `1px solid ${chipColor}33`,
            }}
          />

        </CardContent>

      </Card>

    </motion.div>

  );
};

export default GainerLoserCard;
