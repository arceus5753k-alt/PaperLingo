import React, { useEffect, useState } from "react";
import { Box, Button, Grid, Skeleton, Typography } from "@mui/material";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import ShowChartRoundedIcon from "@mui/icons-material/ShowChartRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import CandlestickChartIcon from "@mui/icons-material/CandlestickChart";
import { useNavigate } from "react-router-dom";

import UserStockshare from "../../components/Portfolio/UserStockshare";
import PageViewsBarChart from "../../components/Portfolio/PageViewsBarChart";
import StatCard from "../../components/Portfolio/StatCard";
import PortfolioTable from "../../components/Portfolio/PortfolioTable";

import apiClient from "../../services/apiClient";
import { getUserDetails } from "../../api/quizApi";

const INITIAL_BALANCE = 10000;

const getValidNumber = (value) => {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const Portfolio = () => {
  const navigate = useNavigate();
  const [balance, setBalance] = useState(null);
  const [portfolioData, setPortfolioData] = useState([]);
  const [balanceLoaded, setBalanceLoaded] = useState(false);
  const [portfolioLoaded, setPortfolioLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchUserData() {
      try {
        const response = await getUserDetails();
        const data = response?.data ?? response;
        const rawBalance = [
          data?.balance,
          data?.user?.balance,
          data?.userData?.balance,
          data?.data?.balance,
          response?.balance,
        ].find((v) => v !== undefined && v !== null && v !== "");

        if (!cancelled) {
          setBalance(getValidNumber(rawBalance));
          setBalanceLoaded(true);
        }
      } catch {
        if (!cancelled) {
          setBalance(null);
          setBalanceLoaded(true);
        }
      }
    }

    async function fetchPortfolioData() {
      try {
        const response = await apiClient.get("/portfolio/portfolio");
        const items = Array.isArray(response.data)
          ? response.data
          : response.data?.portfolio;

        if (!Array.isArray(items)) {
          throw new Error("Portfolio API did not return an array.");
        }

        const normalizedData = items
          .map((item, index) => ({
            id: item._id || item.id || index + 1,
            stockName:
              item.stockName || item.symbol || item.ticker || "Unknown",
            totalQuantity: getValidNumber(item.totalQuantity) ?? 0,
            avgPurchasePrice: getValidNumber(item.avgPurchasePrice) ?? 0,
            currentStockPrice: getValidNumber(item.currentStockPrice) ?? 0,
            gainLossPercentage: getValidNumber(item.gainLossPercentage) ?? 0,
            totalPortfolioValue: getValidNumber(item.totalPortfolioValue) ?? 0,
          }))
          .filter((item) => item.totalQuantity > 0);

        if (!cancelled) {
          setPortfolioData(normalizedData);
        }
      } catch (error) {
        console.error(
          "Error fetching portfolio data:",
          error.response?.data || error.message
        );
        if (!cancelled) {
          setPortfolioData([]);
        }
      } finally {
        if (!cancelled) {
          setPortfolioLoaded(true);
        }
      }
    }

    fetchUserData();
    fetchPortfolioData();

    return () => {
      cancelled = true;
    };
  }, []);

  const overallPortfolioValue = portfolioData.reduce(
    (total, item) => total + item.totalPortfolioValue,
    0
  );

  const dataLoaded = balanceLoaded && portfolioLoaded;
  const gainLoss =
    dataLoaded && balance !== null
      ? balance + overallPortfolioValue - INITIAL_BALANCE
      : 0;

  const formatMoney = (value) =>
    value !== null && Number.isFinite(value)
      ? `$${value.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`
      : "$0.00";

  const gainLossFormatted = `${gainLoss >= 0 ? "+" : "-"}$${Math.abs(
    gainLoss
  ).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  return (
    <Box sx={{ width: "100%", maxWidth: "100%", minWidth: 0 }}>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h2" sx={{ fontSize: { xs: "1.5rem", sm: "1.85rem" } }}>
            Portfolio Overview
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Real-time snapshot of your virtual holdings and cash balance
          </Typography>

        </Box>

        <Button
          variant="contained"
          startIcon={<CandlestickChartIcon />}
          onClick={() => navigate("/dashboard/trade")}
          sx={{
            background: "linear-gradient(135deg, #7c5cfa, #4f46e5)",
            px: 2.5,
          }}
        >
          Trade Stocks
        </Button>

      </Box>

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          {portfolioLoaded ? (
            <StatCard
              title="Invested Market Value"
              value={formatMoney(overallPortfolioValue)}
              icon={<ShowChartRoundedIcon fontSize="small" />}
              subtitle={`${portfolioData.length} active position${
                portfolioData.length === 1 ? "" : "s"
              }`}
            />

          ) : (
            <Skeleton variant="rounded" height={124} sx={{ borderRadius: 4 }} />

          )}
        </Grid>

        <Grid item xs={12} sm={4}>
          {dataLoaded ? (
            <StatCard
              title="Net Gain / Loss"
              value={gainLossFormatted}
              valueColor={gainLoss >= 0 ? "success.main" : "error.main"}
              icon={<TrendingUpRoundedIcon fontSize="small" />}
              subtitle="vs. $10,000 initial capital"
            />
          ) : (
            <Skeleton variant="rounded" height={124} sx={{ borderRadius: 4 }} />

          )}
        </Grid>

        <Grid item xs={12} sm={4}>
          {balanceLoaded ? (
            <StatCard
              title="Available Cash"
              value={formatMoney(balance)}
              icon={<AccountBalanceWalletRoundedIcon fontSize="small" />}
              subtitle="Ready for new orders"
            />
          ) : (
            <Skeleton variant="rounded" height={124} sx={{ borderRadius: 4 }} />

          )}
        </Grid>

      </Grid>

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} lg={8}>
          <PageViewsBarChart rows={portfolioData} />

        </Grid>

        <Grid item xs={12} lg={4}>
          <UserStockshare portfolioData={portfolioData} />

        </Grid>

      </Grid>

      <PortfolioTable rows={portfolioData} />

    </Box>

  );
};

export default Portfolio;
