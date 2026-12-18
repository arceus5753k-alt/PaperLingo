import * as React from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { BarChart } from "@mui/x-charts/BarChart";

const stockColors = [
  "#7c5cfa",
  "#38bdf8",
  "#10b981",
  "#f59e0b",
  "#f43f5e",
  "#22d3ee",
  "#fb923c",
  "#e879f9",
];

export default function PageViewsBarChart({ rows = [] }) {
  const stockNames = rows.map((row) => row.stockName);
  const portfolioValues = rows.map(
    (row) => Number(row.totalPortfolioValue) || 0
  );

  const stockColorMap = {
    type: "ordinal",
    values: stockNames,
    colors: stockNames.map(
      (_, index) => stockColors[index % stockColors.length]
    ),
  };

  return (
    <Card sx={{ width: "100%", height: "100%" }}>
      <CardContent sx={{ p: 2.5 }}>
        <Typography variant="h4" gutterBottom>
          Holdings Breakdown
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Current market value per stock position
        </Typography>

        {rows.length === 0 ? (
          <Box
            sx={{
              height: 260,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
            }}
          >
            <Typography variant="body2" color="text.secondary">
              Buy your first stock in the Trade tab to see your holdings chart.
            </Typography>

          </Box>

        ) : (
          <BarChart
            borderRadius={8}
            xAxis={[
              {
                scaleType: "band",
                categoryGapRatio: 0.45,
                data: stockNames,
                colorMap: stockColorMap,
              },
            ]}
            series={[
              {
                id: "totalPortfolioValue",
                label: "Position Value ($)",
                data: portfolioValues,
                stack: "A",
              },
            ]}
            height={265}
            margin={{
              left: 55,
              right: 16,
              top: 20,
              bottom: 28,
            }}
            grid={{ horizontal: true }}
            slotProps={{
              legend: {
                hidden: true,
              },
            }}
          />

        )}
      </CardContent>

    </Card>

  );
}
