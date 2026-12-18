import React, { useEffect, useState } from "react";
import { Box, Card, CardContent, Chip, Stack, Typography, useTheme } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { getTransactions } from "../../api/transactionApi";

const Transaction = () => {
  const theme = useTheme();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getTransactions();
        const transactions = response?.transactions;

        setData(
          Array.isArray(transactions)
            ? transactions.map((transaction) => ({
                ...transaction,
                id: transaction._id,
              }))
            : []
        );
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load transaction history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  const buyCount = data.filter((t) => t.transactionType === "Buy").length;
  const sellCount = data.filter((t) => t.transactionType === "Sell").length;

  const columns = [
    {
      field: "transactionId",
      headerName: "Order ID",
      flex: 1,
      minWidth: 140,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontFamily: "monospace", fontWeight: 600 }}>
          {params.value}
        </Typography>

      ),
    },
    {
      field: "stockName",
      headerName: "Symbol",
      flex: 0.8,
      minWidth: 100,
      renderCell: (params) => (
        <Typography sx={{ fontWeight: 700 }}>{params.value}</Typography>

      ),
    },
    {
      field: "transactionType",
      headerName: "Side",
      flex: 0.8,
      minWidth: 110,
      renderCell: (params) => {
        const isBuy = params.value === "Buy";
        return (
          <Chip
            size="small"
            label={params.value}
            sx={{
              fontWeight: 700,
              color: isBuy ? "#10b981" : "#f43f5e",
              bgcolor: isBuy
                ? "rgba(16, 185, 129, 0.14)"
                : "rgba(244, 63, 94, 0.14)",
            }}
          />

        );
      },
    },
    { field: "quantity", headerName: "Qty", flex: 0.6, minWidth: 80 },
    {
      field: "pricePerShare",
      headerName: "Fill Price",
      flex: 0.9,
      minWidth: 115,
      renderCell: (params) => `$${Number(params.value || 0).toFixed(2)}`,
    },
    {
      field: "totalTransactionValue",
      headerName: "Total Value",
      flex: 1,
      minWidth: 135,
      renderCell: (params) => (
        <Typography sx={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
          ${Number(params.value || 0).toFixed(2)}
        </Typography>

      ),
    },
    {
      field: "dateTime",
      headerName: "Executed At",
      flex: 1.2,
      minWidth: 175,
    },
  ];

  return (
    <Box sx={{ width: "100%", color: theme.palette.text.primary }}>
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
            Transaction History
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Complete ledger of your simulated market orders
          </Typography>

        </Box>

        <Stack direction="row" spacing={1}>
          <Chip label={`${data.length} Total`} variant="outlined" />
          <Chip
            label={`${buyCount} Buys`}
            sx={{
              color: "#10b981",
              bgcolor: "rgba(16, 185, 129, 0.12)",
            }}
          />

          <Chip
            label={`${sellCount} Sells`}
            sx={{
              color: "#f43f5e",
              bgcolor: "rgba(244, 63, 94, 0.12)",
            }}
          />

        </Stack>

      </Box>

      {error && (
        <Typography color="error" sx={{ mb: 2 }}>
          {error}
        </Typography>

      )}

      <Card>
        <CardContent sx={{ p: { xs: 1.5, sm: 2.5 } }}>
          <DataGrid
            rows={data}
            columns={columns}
            loading={loading}
            getRowId={(row) => row._id || row.id}
            hideFooter
            disableRowSelectionOnClick
            autoHeight
            sx={{
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 2.5,
              color: theme.palette.text.primary,
              "& .MuiDataGrid-columnHeaders": {
                backgroundColor: theme.palette.background.alt,
                borderBottom: `1px solid ${theme.palette.divider}`,
              },
              "& .MuiDataGrid-cell": {
                borderBottom: `1px solid ${theme.palette.divider}`,
                display: "flex",
                alignItems: "center",
              },
            }}
          />

        </CardContent>

      </Card>

    </Box>

  );
};

export default Transaction;
