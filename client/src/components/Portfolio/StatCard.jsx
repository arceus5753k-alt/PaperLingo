import React from "react";
import PropTypes from "prop-types";
import { Box, Card, CardContent, Stack, Typography, useTheme } from "@mui/material";

function StatCard({ title, value, icon, valueColor, subtitle }) {
  const theme = useTheme();

  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ p: 2.5 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.25}>
          <Typography
            component="h2"
            variant="body2"
            sx={{ color: "text.secondary", fontWeight: 600 }}
          >
            {title}
          </Typography>

          {icon && (
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: "10px",
                display: "grid",
                placeItems: "center",
                bgcolor: theme.palette.primary.light,
                color: theme.palette.primary.main,
              }}
            >
              {icon}
            </Box>

          )}
        </Stack>

        <Typography
          variant="h3"
          component="p"
          sx={{
            fontWeight: 800,
            fontVariantNumeric: "tabular-nums",
            color: valueColor || "text.primary",
          }}
        >
          {value}
        </Typography>

        {subtitle && (
          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: "block" }}>
            {subtitle}
          </Typography>

        )}
      </CardContent>

    </Card>

  );
}

StatCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  icon: PropTypes.node,
  valueColor: PropTypes.string,
  subtitle: PropTypes.string,
};

export default StatCard;
