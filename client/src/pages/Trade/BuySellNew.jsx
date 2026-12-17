import React, { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import TickerSearch from "../../components/Trade/TickerSearch";
import Modal from "../../components/Trade/Modal";
import CandleStickGraph from "../../components/Trade/CandleStickGraph";
import { closestStockValue } from "../../utils/closestStockValue";
import { getStockDetails, getUserBalance } from "../../api/stockApi";
import { setUser } from "../../redux/UserSlice";

const BuySellNew = () => {
  const theme = useTheme();
  const location = useLocation();
  const dispatch = useDispatch();

  const [selectedStock, setSelectedStock] = useState(null);
  const [stockDetails, setStockDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [loadingPrice, setLoadingPrice] = useState(false);
  const [balance, setBalance] = useState(0);
  const [stockPrice, setStockPrice] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [transactionType, setTransactionType] = useState("Buy");
  const [candleData, setCandleData] = useState(null);
  const [timeframe, setTimeframe] = useState("15m");

  useEffect(() => {
    const preselect = location.state?.preselectSymbol;
    if (preselect) {
      setSelectedStock({ symbol: preselect, name: preselect });
    }
  }, [location.state]);

  const fetchStockDetails = useCallback(async (stock) => {
    if (!stock) return;
    setErrorMessage("");
    setLoadingDetails(true);
    try {
      const response = await getStockDetails(stock.symbol);
      if (response) setStockDetails(response);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Could not load holdings.");
    } finally {
      setLoadingDetails(false);
    }
  }, []);

  const fetchUserBalance = useCallback(async () => {
    try {
      const data = await getUserBalance();
      if (data) {
        setBalance(Number(data.balance) || 0);
        dispatch(setUser(data));
      }
    } catch {
      // Keep existing balance if refresh fails.
    }
  }, [dispatch]);

  const fetchStockValue = useCallback(async (stock, interval = timeframe) => {
    if (!stock) return;
    setLoadingPrice(true);
    setErrorMessage("");
    try {
      const stockData = await closestStockValue(stock.symbol, interval);
      if (stockData.message) {
        setStockPrice(0);
        setCandleData(null);
        setErrorMessage(stockData.message);
      } else {
        setStockPrice(parseFloat(stockData.data["4. close"]));
        setCandleData(stockData.dataR);
      }
    } catch {
      setErrorMessage("Error fetching stock price");
    } finally {
      setLoadingPrice(false);
    }
  }, [timeframe]);

  useEffect(() => {
    fetchUserBalance();
  }, [fetchUserBalance]);

  useEffect(() => {
    if (selectedStock) {
      fetchStockDetails(selectedStock);
    }
  }, [selectedStock, fetchStockDetails]);

  useEffect(() => {
    if (selectedStock) {
      fetchStockValue(selectedStock, timeframe);
    }
  }, [selectedStock, timeframe, fetchStockValue]);

  const handleOrderSuccess = () => {
    fetchUserBalance();
    if (selectedStock) {
      fetchStockDetails(selectedStock);
    }
  };

  const isBusy = loadingDetails || loadingPrice;

  return (
    <Stack spacing={3}>
      <TickerSearch onSelectStock={setSelectedStock} compact={Boolean(selectedStock)} />

      {selectedStock && (
        <Grid container spacing={2.5} alignItems="stretch">
          <Grid item xs={12} lg={4}>
            <Card sx={{ height: "100%" }}>
              <CardContent
                sx={{
                  p: 3,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 2.5,
                }}
              >
                <Box>
                  <Chip
                    label={selectedStock.symbol}
                    size="small"
                    sx={{
                      mb: 1,
                      fontWeight: 800,
                      bgcolor: theme.palette.primary.light,
                      color: theme.palette.primary.main,
                    }}
                  />
                  <Typography variant="h3" sx={{ mb: 0.5 }}>
                    {selectedStock.name || selectedStock.symbol}
                  </Typography>

                  {isBusy ? (
                    <Box sx={{ py: 4, display: "flex", justifyContent: "center" }}>
                      <CircularProgress size={30} />
                    </Box>
                  ) : errorMessage ? (
                    <Alert severity="error" sx={{ mt: 2 }}>
                      {errorMessage}
                    </Alert>
                  ) : (
                    <Stack spacing={1.5} sx={{ mt: 2.5 }}>
                      <Box
                        sx={{
                          p: 2,
                          borderRadius: 3,
                          bgcolor: theme.palette.background.alt,
                          border: `1px solid ${theme.palette.divider}`,
                        }}
                      >
                        <Typography variant="caption" color="text.secondary">
                          Latest Closing Price
                        </Typography>
                        <Typography
                          variant="h2"
                          sx={{
                            fontWeight: 800,
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {stockPrice > 0 ? `$${stockPrice.toFixed(2)}` : "Unavailable"}
                        </Typography>
                      </Box>

                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="body2" color="text.secondary">
                          Shares Owned
                        </Typography>
                        <Typography variant="body2" fontWeight={700}>
                          {stockDetails?.totalQuantity || 0}
                        </Typography>
                      </Stack>

                      <Stack direction="row" justifyContent="space-between">
                        <Typography variant="body2" color="text.secondary">
                          Available Cash
                        </Typography>
                        <Typography variant="body2" fontWeight={700}>
                          ${balance.toFixed(2)}
                        </Typography>
                      </Stack>
                    </Stack>
                  )}
                </Box>

                <Stack direction="row" spacing={1.5}>
                  <Button
                    fullWidth
                    variant="contained"
                    color="success"
                    size="large"
                    onClick={() => {
                      setTransactionType("Buy");
                      setIsOpen(true);
                    }}
                    disabled={isBusy || stockPrice <= 0}
                  >
                    Buy
                  </Button>

                  <Button
                    fullWidth
                    variant="contained"
                    color="error"
                    size="large"
                    onClick={() => {
                      setTransactionType("Sell");
                      setIsOpen(true);
                    }}
                    disabled={
                      isBusy ||
                      stockPrice <= 0 ||
                      !(stockDetails?.totalQuantity > 0)
                    }
                  >
                    Sell
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} lg={8}>
            <CandleStickGraph
              stockData={candleData}
              symbol={selectedStock.symbol}
              timeframe={timeframe}
              onTimeframeChange={setTimeframe}
              loading={loadingPrice}
              error={errorMessage}
            />
          </Grid>
        </Grid>
      )}

      <Modal
        open={isOpen}
        onClose={() => setIsOpen(false)}
        onSuccess={handleOrderSuccess}
        balance={balance}
        stockPrice={stockPrice}
        selectedStock={selectedStock}
        transactionType={transactionType}
        availableQuantity={stockDetails?.totalQuantity || 0}
      />
    </Stack>
  );
};

export default BuySellNew;
