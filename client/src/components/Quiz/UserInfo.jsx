import React from "react";
import {
  Box,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import EmojiEventsRoundedIcon from "@mui/icons-material/EmojiEventsRounded";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";

const UserInfo = ({ points, balance, pointsLoading }) => {
  const theme = useTheme();

  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h4" sx={{ mb: 2 }}>
          Your Rewards
        </Typography>

        {pointsLoading ? (
          <Box sx={{ py: 4, display: "flex", justifyContent: "center" }}>
            <CircularProgress size={28} />

          </Box>

        ) : (
          <Stack spacing={2}>
            <Box
              sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: theme.palette.background.alt,
                border: `1px solid ${theme.palette.divider}`,
                display: "flex",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: "12px",
                  display: "grid",
                  placeItems: "center",
                  bgcolor: theme.palette.primary.light,
                  color: theme.palette.primary.main,
                }}
              >
                <EmojiEventsRoundedIcon />
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary">
                  Total Quiz Points
                </Typography>

                <Typography variant="h3" sx={{ fontWeight: 800 }}>
                  {points !== null ? points : 0}
                </Typography>

              </Box>

            </Box>

            <Box
              sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: theme.palette.background.alt,
                border: `1px solid ${theme.palette.divider}`,
                display: "flex",
                alignItems: "center",
                gap: 2,
              }}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: "12px",
                  display: "grid",
                  placeItems: "center",
                  bgcolor: "rgba(16, 185, 129, 0.14)",
                  color: theme.palette.success.main,
                }}
              >
                <AccountBalanceWalletRoundedIcon />
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary">
                  Virtual Cash Balance
                </Typography>

                <Typography
                  variant="h3"
                  sx={{ fontWeight: 800, fontVariantNumeric: "tabular-nums" }}
                >
                  ${Number(balance || 0).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </Typography>

              </Box>

            </Box>

          </Stack>

        )}
      </CardContent>

    </Card>

  );
};

export default UserInfo;
