import React from "react";
import { DataGrid } from "@mui/x-data-grid";
import { Box, Card, CardContent, Chip, Typography, useTheme } from "@mui/material";

const columns = [
  {
    field: "stockName",
    headerName: "Symbol",
    flex: 1,
    minWidth: 110,
    renderCell: (params) => (
      <Typography sx={{ fontWeight: 700, fontSize: "0.9rem" }}>
        {params.value}
      </Typography>

    ),
  },
  {
    field: "totalQuantity",
    headerName: "Shares",
    flex: 0.8,
    minWidth: 85,
  },
  {
    field: "avgPurchasePrice",
    headerName: "Avg Cost",
    flex: 1,
    minWidth: 115,
    renderCell: (params) => `$${Number(params.value || 0).toFixed(2)}`,
  },
  {
    field: "currentStockPrice",
    headerName: "Current Price",
    flex: 1,
    minWidth: 120,
    renderCell: (params) => `$${Number(params.value || 0).toFixed(2)}`,
  },
  {
    field: "gainLossPercentage",
    headerName: "Return %",
    flex: 1,
    minWidth: 130,
    renderCell: (params) => {
      const val = Number(params.value || 0);
      const positive = val >= 0;
      return (
        <Chip
          size="small"
          label={`${positive ? "+" : ""}${val.toFixed(2)}%`}
          sx={{
            fontWeight: 700,
            fontVariantNumeric: "tabular-nums",
            color: positive ? "#10b981" : "#f43f5e",
            bgcolor: positive
              ? "rgba(16, 185, 129, 0.14)"
              : "rgba(244, 63, 94, 0.14)",
          }}
        />

      );
    },
  },
  {
    field: "totalPortfolioValue",
    headerName: "Market Value",
    flex: 1,
    minWidth: 130,
    renderCell: (params) => (
      <Typography sx={{ fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
        ${Number(params.value || 0).toFixed(2)}
      </Typography>

    ),
  },
];

export default function PortfolioTable({ rows = [] }) {
  const theme = useTheme();

  const tableRows = rows.map((row, index) => ({
    ...row,
    id: row.id ?? row._id ?? `${row.stockName}-${index}`,
  }));

  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        <Typography variant="h4" sx={{ mb: 2 }}>
          Open Positions
        </Typography>

        <Box sx={{ width: "100%", overflowX: "auto" }}>
          <DataGrid
            autoHeight
            rows={tableRows}
            columns={columns}
            hideFooter
            disableRowSelectionOnClick
            disableColumnFilter
            disableColumnSelector
            disableColumnMenu
            disableColumnResize
            sx={{
              minWidth: 640,
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 2.5,
              backgroundColor: theme.palette.background.paper,
              "& .MuiDataGrid-cell": {
                color: theme.palette.text.primary,
                borderBottom: `1px solid ${theme.palette.divider}`,
                display: "flex",
                alignItems: "center",
              },
              "& .MuiDataGrid-columnHeaders": {
                backgroundColor: theme.palette.background.alt,
                borderBottom: `1px solid ${theme.palette.divider}`,
                fontWeight: 700,
              },
              "& .MuiDataGrid-row:hover": {
                backgroundColor: theme.palette.action.hover,
              },
            }}
          />

        </Box>

      </CardContent>

    </Card>

  );
}
