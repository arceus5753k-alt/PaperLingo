import React, { useEffect, useState } from "react";
import { PieChart } from "@mui/x-charts/PieChart";
import Typography from "@mui/material/Typography";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import LinearProgress, {
  linearProgressClasses,
} from "@mui/material/LinearProgress";

const colors = [
  "#7c5cfa",
  "#38bdf8",
  "#10b981",
  "#f59e0b",
  "#f43f5e",
  "#22d3ee",
  "#fb923c",
  "#e879f9",
];

export default function UserStockshare({ portfolioData }) {
  const [data, setData] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [totalValue, setTotalValue] = useState("0.00");

  useEffect(() => {
    if (!portfolioData || portfolioData.length === 0) {
      setData([]);
      setStocks([]);
      setTotalValue("0.00");
      return;
    }

    const active = portfolioData.filter(
      (stock) => Number(stock.totalQuantity) > 0
    );

    let total = 0;
    const chartData = active
      .map((stock) => {
        const value =
          Number(stock.totalPortfolioValue) > 0
            ? Number(stock.totalPortfolioValue)
            : Number(stock.totalQuantity) * Number(stock.avgPurchasePrice);

        total += value;
        return {
          label: stock.stockName,
          value,
        };
      })
      .filter((item) => item.value > 0);

    if (total === 0 || chartData.length === 0) {
      setData([]);
      setStocks([]);
      setTotalValue("0.00");
      return;
    }

    const stockDetails = chartData.map((item, index) => ({
      name: item.label,
      percentage: (item.value / total) * 100,
      color: colors[index % colors.length],
    }));

    setData(chartData);
    setStocks(stockDetails);
    setTotalValue(total.toFixed(2));
  }, [portfolioData]);

  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ p: 2.5 }}>
        <Typography variant="h4" gutterBottom>
          Allocation
        </Typography>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          Share of portfolio value
        </Typography>

        {data.length === 0 ? (
          <Box
            sx={{
              height: 260,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              textAlign: "center",
            }}
          >
            <Typography variant="h6" color="text.secondary" sx={{ mb: 0.5 }}>
              No active positions
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Your portfolio allocation will appear here.
            </Typography>

          </Box>

        ) : (
          <>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                mb: 2,
              }}
            >
              <PieChart
                colors={colors}
                margin={{ left: 20, right: 20, top: 10, bottom: 10 }}
                series={[
                  {
                    data,
                    innerRadius: 68,
                    outerRadius: 94,
                    paddingAngle: 2,
                    cornerRadius: 4,
                    highlightScope: {
                      faded: "global",
                      highlighted: "item",
                    },
                  },
                ]}
                height={220}
                width={220}
                slotProps={{
                  legend: { hidden: true },
                }}
              />

              <Box
                sx={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  textAlign: "center",
                  pointerEvents: "none",
                }}
              >
                <Typography variant="caption" color="text.secondary" display="block">
                  Total
                </Typography>

                <Typography
                  variant="h6"
                  sx={{ fontWeight: 800, fontVariantNumeric: "tabular-nums" }}
                >
                  ${Number(totalValue).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </Typography>

              </Box>

            </Box>

            <Stack spacing={1.5} sx={{ maxHeight: 165, overflowY: "auto", pr: 0.5 }}>
              {stocks.map((stock) => (
                <Box key={stock.name}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{ mb: 0.5 }}
                  >
                    <Typography variant="body2" fontWeight={600}>
                      {stock.name}
                    </Typography>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {stock.percentage.toFixed(1)}%
                    </Typography>

                  </Stack>

                  <LinearProgress
                    variant="determinate"
                    value={stock.percentage}
                    sx={{
                      height: 6,
                      borderRadius: 999,
                      [`& .${linearProgressClasses.bar}`]: {
                        backgroundColor: stock.color,
                        borderRadius: 999,
                      },
                    }}
                  />

                </Box>

              ))}
            </Stack>

          </>

        )}
      </CardContent>

    </Card>

  );
}
