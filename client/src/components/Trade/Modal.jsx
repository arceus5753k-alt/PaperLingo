import React, { useState, useEffect } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Snackbar,
  Stack,
  TextField,
  Typography,
  useTheme,
} from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import RemoveRoundedIcon from "@mui/icons-material/RemoveRounded";
import apiClient from "../../services/apiClient";

export default function Modal({
  open,
  onClose,
  onSuccess,
  selectedStock,
  balance,
  stockPrice,
  transactionType,
  availableQuantity,
}) {
  const theme = useTheme();
  const [quantity, setQuantity] = useState(1);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const safeBalance = Number(balance) || 0;
  const safePrice = Number(stockPrice) || 0;
  const safeAvailable = Number(availableQuantity) || 0;

  const maxQuantity =
    transactionType === "Buy"
      ? safePrice > 0
        ? Math.floor(safeBalance / safePrice)
        : 0
      : safeAvailable;

  const totalCost = quantity * safePrice;

  useEffect(() => {
    setQuantity(1);
    setError("");
  }, [open, transactionType]);

  const handleIncreaseQuantity = () => {
    if (quantity + 1 <= maxQuantity) {
      setQuantity(quantity + 1);
    }
  };

  const handleDecreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handleQuantityChange = (e) => {
    const value = Math.floor(Number(e.target.value));
    if (!Number.isFinite(value) || value < 1) {
      setQuantity(1);
      return;
    }
    setQuantity(maxQuantity > 0 ? Math.min(value, maxQuantity) : 1);
  };

  const handleTransaction = async () => {
    if (submitting) return;
    setSubmitting(true);
    setError("");

    try {
      const response = await apiClient.put("/transaction/add-transaction", {
        stockName: selectedStock.symbol,
        transactionType,
        quantity,
      });

      const { transaction, updatedBalance } = response.data;
      setSuccessMessage(
        `${transactionType === "Buy" ? "Bought" : "Sold"} ${
          transaction.quantity
        } ${transaction.stockName} at $${Number(transaction.pricePerShare).toFixed(2)}`
      );
      setSnackbarOpen(true);
      onSuccess?.(updatedBalance);
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not complete the trade. Check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isBuy = transactionType === "Buy";

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 4,
            border: `1px solid ${theme.palette.divider}`,
          },
        }}
      >
        <DialogTitle
          sx={{
            textAlign: "center",
            fontWeight: 800,
            fontSize: "1.3rem",
            borderBottom: `1px solid ${theme.palette.divider}`,
          }}
        >
          {transactionType} {selectedStock?.symbol}
        </DialogTitle>

        <DialogContent sx={{ p: 3 }}>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <Box
              sx={{
                p: 2,
                borderRadius: 3,
                bgcolor: theme.palette.background.alt,
                border: `1px solid ${theme.palette.divider}`,
              }}
            >
              <Stack direction="row" justifyContent="space-between" mb={0.75}>
                <Typography variant="body2" color="text.secondary">
                  {isBuy ? "Available Cash" : "Owned Shares"}
                </Typography>

                <Typography variant="body2" fontWeight={700}>
                  {isBuy
                    ? `$${safeBalance.toFixed(2)}`
                    : `${safeAvailable} shares`}
                </Typography>

              </Stack>

              <Stack direction="row" justifyContent="space-between">
                <Typography variant="body2" color="text.secondary">
                  Market Price
                </Typography>

                <Typography variant="body2" fontWeight={700}>
                  ${safePrice.toFixed(2)}
                </Typography>

              </Stack>

            </Box>

            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", textAlign: "center", mb: 1 }}
              >
                Select Quantity (Max: {maxQuantity})
              </Typography>

              <Stack
                direction="row"
                spacing={1.5}
                alignItems="center"
                justifyContent="center"
              >
                <IconButton
                  onClick={handleDecreaseQuantity}
                  disabled={quantity <= 1}
                  sx={{ border: `1px solid ${theme.palette.divider}` }}
                >
                  <RemoveRoundedIcon />
                </IconButton>

                <TextField
                  value={quantity}
                  onChange={handleQuantityChange}
                  inputProps={{
                    min: 1,
                    max: Math.max(1, maxQuantity),
                    type: "number",
                    style: { textAlign: "center", fontWeight: 700 },
                  }}
                  sx={{ width: 96 }}
                  size="small"
                />

                <IconButton
                  onClick={handleIncreaseQuantity}
                  disabled={quantity >= maxQuantity}
                  sx={{ border: `1px solid ${theme.palette.divider}` }}
                >
                  <AddRoundedIcon />
                </IconButton>

              </Stack>

              {maxQuantity > 0 && (
                <Stack
                  direction="row"
                  spacing={1}
                  justifyContent="center"
                  sx={{ mt: 1.5 }}
                >
                  {[1, 5, 10]
                    .filter((preset) => preset <= maxQuantity)
                    .map((preset) => (
                      <Chip
                        key={preset}
                        label={`${preset} sh`}
                        size="small"
                        onClick={() => setQuantity(preset)}
                        variant={quantity === preset ? "filled" : "outlined"}
                      />

                    ))}
                  <Chip
                    label="Max"
                    size="small"
                    onClick={() => setQuantity(maxQuantity)}
                    variant={quantity === maxQuantity ? "filled" : "outlined"}
                  />

                </Stack>

              )}
            </Box>

            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ pt: 1, borderTop: `1px solid ${theme.palette.divider}` }}
            >
              <Typography variant="body1" fontWeight={600}>
                Estimated {isBuy ? "Cost" : "Proceeds"}
              </Typography>

              <Typography
                variant="h5"
                sx={{ fontWeight: 800, fontVariantNumeric: "tabular-nums" }}
              >
                ${totalCost.toFixed(2)}
              </Typography>

            </Stack>

            {error && <Alert severity="error">{error}</Alert>}

            <Stack direction="row" spacing={1.5}>
              <Button
                fullWidth
                variant="outlined"
                onClick={onClose}
                disabled={submitting}
              >
                Cancel
              </Button>

              <Button
                fullWidth
                variant="contained"
                color={isBuy ? "success" : "error"}
                onClick={handleTransaction}
                disabled={submitting || maxQuantity < 1 || quantity > maxQuantity}
              >
                {submitting ? "Placing Order..." : `Confirm ${transactionType}`}
              </Button>

            </Stack>

          </Stack>

        </DialogContent>

      </Dialog>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3500}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity="success"
          sx={{ width: "100%" }}
        >
          {successMessage}
        </Alert>

      </Snackbar>

    </>

  );
}
