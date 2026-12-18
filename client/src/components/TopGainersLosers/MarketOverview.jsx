import React, { useCallback, useEffect, useState } from "react";
import GainersLosersList from "./GainersLosersList";
import { Box, Button, Grid, Skeleton, Typography } from "@mui/material";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import { fetchGainersAndLosers } from "../../api/homeApi";

const MarketOverview = () => {
  const [stockData, setStockData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchGainersAndLosers();
      if (!data || Object.keys(data).length === 0) {
        throw new Error("No data available");
      }
      setStockData(data);
    } catch {
      setError("Could not load market movers right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getData();
  }, [getData]);

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 1.5,
          gap: 1,
        }}
      >
        <Box>
          <Typography variant="h3">Market Overview</Typography>

          <Typography variant="body2" color="text.secondary">
            Click any ticker to open it in the trading terminal
          </Typography>

        </Box>

      </Box>

      {loading ? (
        <Grid container spacing={1.5} sx={{ mt: 1 }}>
          {[0, 1, 2, 3].map((idx) => (
            <Grid item xs={12} md={6} key={idx}>
              <Skeleton variant="rounded" height={76} sx={{ borderRadius: 3 }} />

            </Grid>

          ))}
        </Grid>

      ) : error ? (
        <Box sx={{ py: 3, display: "flex", alignItems: "center", gap: 2 }}>
          <Typography color="text.secondary">{error}</Typography>

          <Button
            size="small"
            variant="outlined"
            startIcon={<RefreshRoundedIcon />}
            onClick={getData}
          >
            Retry
          </Button>

        </Box>

      ) : (
        <GainersLosersList data={stockData} />

      )}
    </Box>

  );
};

export default MarketOverview;
