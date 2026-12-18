import React, { useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  InputAdornment,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Stack,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import apiClient from "../../services/apiClient";

const POPULAR_TICKERS = [
  { symbol: "AAPL", name: "Apple Inc." },
  { symbol: "NVDA", name: "NVIDIA Corp." },
  { symbol: "MSFT", name: "Microsoft Corp." },
  { symbol: "TSLA", name: "Tesla Inc." },
  { symbol: "AMZN", name: "Amazon.com Inc." },
  { symbol: "GOOGL", name: "Alphabet Inc." },
];

const TickerSearch = ({ onSelectStock, compact = false }) => {
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState([]);
  const [message, setMessage] = useState("");

  const theme = useTheme();

  const fetchTickers = async () => {
    if (!inputValue.trim() || loading) return;

    setLoading(true);
    setMessage("");

    try {
      const response = await apiClient.get("/home/search", {
        params: { keyword: inputValue.trim() },
      });

      const results = Array.isArray(response.data) ? response.data : [];
      setOptions(results);
      if (!results.length) {
        setMessage("No stocks found. Try a ticker symbol such as AAPL or NVDA.");
      }
    } catch (error) {
      setOptions([]);
      setMessage(
        error.response?.data?.error ||
          error.response?.data?.message ||
          "Search failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (option) => {
    onSelectStock(option);
    setOptions([]);
    setInputValue("");
    setMessage("");
  };

  return (
    <Card
      sx={{
        width: "100%",
        maxWidth: compact ? "100%" : 720,
        mx: "auto",
      }}
    >
      <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
        {!compact && (
          <Box sx={{ textAlign: "center", mb: 3 }}>
            <Typography variant="h3" gutterBottom>
              Trading Terminal
            </Typography>

            <Typography variant="body2" color="text.secondary">
              Search any stock symbol or pick a popular ticker to view charts and place paper orders.
            </Typography>

          </Box>

        )}

        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          sx={{ width: "100%" }}
        >
          <TextField
            placeholder="Search symbol or company (e.g. AAPL, Tesla)..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                fetchTickers();
              }
            }}
            fullWidth
            size="medium"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon color="action" />
                </InputAdornment>

              ),
            }}
          />

          <Button
            variant="contained"
            onClick={fetchTickers}
            disabled={loading || !inputValue.trim()}
            sx={{
              background: "linear-gradient(135deg, #7c5cfa, #4f46e5)",
              px: 3,
              minWidth: { xs: "100%", sm: 130 },
              height: 52,
            }}
          >
            {loading ? <CircularProgress color="inherit" size={22} /> : "Search"}

          </Button>

        </Stack>

        <Stack
          direction="row"
          flexWrap="wrap"
          alignItems="center"
          gap={1}
          sx={{ mt: 2 }}
        >
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            Popular:
          </Typography>

          {POPULAR_TICKERS.map((ticker) => (
            <Chip
              key={ticker.symbol}
              label={ticker.symbol}
              size="small"
              clickable
              onClick={() => handleSelect(ticker)}
              sx={{
                fontWeight: 700,
                bgcolor: theme.palette.primary.light,
                color: theme.palette.primary.main,
                "&:hover": {
                  bgcolor: theme.palette.primary.main,
                  color: "#fff",
                },
              }}
            />

          ))}
        </Stack>

        {message && (
          <Typography
            role="status"
            variant="body2"
            color="text.secondary"
            sx={{ mt: 2 }}
          >
            {message}
          </Typography>

        )}

        {options.length > 0 && (
          <List
            sx={{
              mt: 2,
              maxHeight: 280,
              overflowY: "auto",
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 2.5,
              p: 0.75,
            }}
          >
            {options.map((option) => (
              <ListItem key={option.symbol} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => handleSelect(option)}
                  sx={{ borderRadius: 2 }}
                >
                  <ListItemText
                    primary={option.symbol}
                    secondary={option.name}
                    primaryTypographyProps={{ fontWeight: 700 }}
                  />

                </ListItemButton>

              </ListItem>

            ))}
          </List>

        )}
      </CardContent>

    </Card>

  );
};

export default TickerSearch;
