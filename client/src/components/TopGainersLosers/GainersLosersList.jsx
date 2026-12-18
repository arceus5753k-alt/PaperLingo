import React, { useState } from "react";
import { Box, Grid, Tab, Tabs, Typography } from "@mui/material";
import GainerLoserCard from "./GainerLoserCard";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import TrendingDownRoundedIcon from "@mui/icons-material/TrendingDownRounded";
import BarChartRoundedIcon from "@mui/icons-material/BarChartRounded";
import { useTheme } from "@mui/material/styles";

const GainersLosersList = ({ data }) => {
  const [value, setValue] = useState("gainers");
  const theme = useTheme();

  const listMap = {
    gainers: data?.top_gainers || [],
    losers: data?.top_losers || [],
    active: data?.most_actively_traded || [],
  };

  const activeStocks = listMap[value] || [];

  return (
    <Box sx={{ width: "100%" }}>
      <Tabs
        value={value}
        onChange={(_, newValue) => setValue(newValue)}
        aria-label="Market Movers Tabs"
        sx={{
          mb: 2.5,
          minHeight: 42,
          "& .MuiTabs-indicator": {
            height: 3,
            borderRadius: 2,
            backgroundColor: theme.palette.primary.main,
          },
          "& .MuiTab-root": {
            minHeight: 42,
            fontWeight: 600,
            color: theme.palette.text.secondary,
            "&.Mui-selected": {
              color: theme.palette.primary.main,
            },
          },
        }}
      >
        <Tab
          icon={<TrendingUpRoundedIcon fontSize="small" />}
          iconPosition="start"
          value="gainers"
          label="Top Gainers"
        />
        <Tab
          icon={<TrendingDownRoundedIcon fontSize="small" />}
          iconPosition="start"
          value="losers"
          label="Top Losers"
        />
        <Tab
          icon={<BarChartRoundedIcon fontSize="small" />}
          iconPosition="start"
          value="active"
          label="Most Active"
        />
      </Tabs>

      {activeStocks.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 2 }}>
          No market mover data available right now.
        </Typography>

      ) : (
        <Grid container spacing={1.5}>
          {activeStocks.map((stock, index) => (
            <Grid item xs={12} md={6} key={`${value}-${stock.ticker || index}`}>
              <GainerLoserCard stock={stock} delay={index * 0.05} />

            </Grid>

          ))}
        </Grid>

      )}
    </Box>

  );
};

export default GainersLosersList;
