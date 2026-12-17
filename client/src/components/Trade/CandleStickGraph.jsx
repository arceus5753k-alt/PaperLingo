import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  createChart,
} from "lightweight-charts";
import {
  Box,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import FitScreenRoundedIcon from "@mui/icons-material/FitScreenRounded";
import { useTheme } from "@mui/material/styles";
import { formatStockData } from "../../utils/formatStockData";

const TIMEFRAMES = [
  { value: "1m", label: "1m", desc: "1-minute candles" },
  { value: "5m", label: "5m", desc: "5-minute candles" },
  { value: "15m", label: "15m", desc: "15-minute candles" },
  { value: "1h", label: "1H", desc: "1-hour candles" },
  { value: "1d", label: "1D", desc: "Daily candles" },
];

const CandleStickGraph = ({
  stockData,
  symbol,
  timeframe = "15m",
  onTimeframeChange,
  loading = false,
  error = "",
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const isIntraday = timeframe !== "1d";

  const containerRef = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);

  const candles = useMemo(() => {
    if (!stockData) return [];
    const raw = formatStockData(stockData);
    const seen = new Set();
    const out = [];

    for (const item of raw) {
      const sec = Math.floor(item.x / 1000);
      if (!Number.isFinite(sec) || seen.has(sec)) continue;
      seen.add(sec);
      out.push({
        time: sec,
        open: Number(item.y[0]),
        high: Number(item.y[1]),
        low: Number(item.y[2]),
        close: Number(item.y[3]),
      });
    }
    return out;
  }, [stockData]);

  const [hoveredOhlc, setHoveredOhlc] = useState(null);
  const displayOhlc = hoveredOhlc || candles[candles.length - 1] || null;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const chart = createChart(el, {
      width: el.clientWidth,
      height: el.clientHeight,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: theme.palette.text.secondary,
        fontFamily: theme.typography.fontFamily,
      },
      grid: {
        vertLines: { color: isDark ? "rgba(148,163,184,0.08)" : "rgba(15,23,42,0.06)" },
        horzLines: { color: isDark ? "rgba(148,163,184,0.08)" : "rgba(15,23,42,0.06)" },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: theme.palette.primary.main,
          labelBackgroundColor: theme.palette.primary.main,
        },
        horzLine: {
          color: theme.palette.primary.main,
          labelBackgroundColor: theme.palette.primary.main,
        },
      },
      rightPriceScale: {
        borderColor: theme.palette.divider,
      },
      timeScale: {
        borderColor: theme.palette.divider,
        timeVisible: isIntraday,
        secondsVisible: false,
        rightOffset: 4,
        barSpacing: 8,
        minBarSpacing: 3,
      },
      localization: {
        timeFormatter: (time) => {
          const d = new Date(Number(time) * 1000);
          return isIntraday
            ? d.toLocaleString(undefined, {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              })
            : d.toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              });
        },
      },
    });

    const series = chart.addSeries(CandlestickSeries, {
      upColor: "#10b981",
      downColor: "#f43f5e",
      borderUpColor: "#10b981",
      borderDownColor: "#f43f5e",
      wickUpColor: "#10b981",
      wickDownColor: "#f43f5e",
    });

    chartRef.current = chart;
    seriesRef.current = series;

    const handleCrosshair = (param) => {
      if (!param || !param.time) {
        setHoveredOhlc(null);
        return;
      }
      const data = param.seriesData.get(series);
      if (data) {
        setHoveredOhlc(data);
      } else {
        setHoveredOhlc(null);
      }
    };

    chart.subscribeCrosshairMove(handleCrosshair);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          chart.applyOptions({ width, height });
        }
      }
    });
    resizeObserver.observe(el);

    return () => {
      resizeObserver.disconnect();
      chart.unsubscribeCrosshairMove(handleCrosshair);
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    chart.applyOptions({
      layout: {
        textColor: theme.palette.text.secondary,
      },
      grid: {
        vertLines: { color: isDark ? "rgba(148,163,184,0.08)" : "rgba(15,23,42,0.06)" },
        horzLines: { color: isDark ? "rgba(148,163,184,0.08)" : "rgba(15,23,42,0.06)" },
      },
      rightPriceScale: { borderColor: theme.palette.divider },
      timeScale: {
        borderColor: theme.palette.divider,
        timeVisible: isIntraday,
        secondsVisible: false,
        tickMarkFormatter: (time) => {
          const d = new Date(Number(time) * 1000);
          return isIntraday
            ? d.toLocaleTimeString(undefined, {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              })
            : d.toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
              });
        },
      },
      localization: {
        timeFormatter: (time) => {
          const d = new Date(Number(time) * 1000);
          return isIntraday
            ? d.toLocaleString(undefined, {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              })
            : d.toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              });
        },
      },
    });
  }, [isDark, isIntraday, theme]);

  useEffect(() => {
    const series = seriesRef.current;
    const chart = chartRef.current;
    if (!series || !chart) return;

    series.setData(candles);
    if (candles.length > 0) {
      chart.timeScale().fitContent();
    }
    setHoveredOhlc(null);
  }, [candles]);

  const activeMeta =
    TIMEFRAMES.find((tf) => tf.value === timeframe) || TIMEFRAMES[2];

  const isUp = displayOhlc ? displayOhlc.close >= displayOhlc.open : true;

  return (
    <Card sx={{ width: "100%" }}>
      <CardContent sx={{ p: { xs: 1.5, sm: 2.5 } }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          spacing={1.5}
          sx={{ mb: 1.5 }}
        >
          <Box>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {symbol ? `${symbol} Candlestick` : "Price History"}
              </Typography>
              {loading && <CircularProgress size={16} />}
            </Stack>
            <Typography variant="caption" color="text.secondary">
              {activeMeta.desc} · Scroll to zoom, drag to pan
            </Typography>
          </Box>

          <Stack direction="row" alignItems="center" spacing={1}>
            {onTimeframeChange && (
              <ToggleButtonGroup
                size="small"
                exclusive
                value={timeframe}
                onChange={(_, next) => {
                  if (next) onTimeframeChange(next);
                }}
                aria-label="Chart timeframe"
                sx={{
                  "& .MuiToggleButton-root": {
                    px: 1.5,
                    py: 0.5,
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    borderColor: theme.palette.divider,
                    color: theme.palette.text.secondary,
                    "&.Mui-selected": {
                      bgcolor: theme.palette.primary.light,
                      color: theme.palette.primary.main,
                      borderColor: `${theme.palette.primary.main}55`,
                    },
                  },
                }}
              >
                {TIMEFRAMES.map((tf) => (
                  <ToggleButton key={tf.value} value={tf.value}>
                    {tf.label}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            )}

            <Tooltip title="Reset zoom">
              <IconButton
                size="small"
                onClick={() => chartRef.current?.timeScale().fitContent()}
                aria-label="Reset zoom"
                sx={{ border: `1px solid ${theme.palette.divider}` }}
              >
                <FitScreenRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>

        {displayOhlc && (
          <Stack
            direction="row"
            flexWrap="wrap"
            gap={2}
            sx={{
              mb: 1,
              fontSize: "0.78rem",
              fontVariantNumeric: "tabular-nums",
              color: theme.palette.text.secondary,
            }}
          >
            <span>
              O{" "}
              <strong style={{ color: isUp ? "#10b981" : "#f43f5e" }}>
                ${displayOhlc.open.toFixed(2)}
              </strong>
            </span>
            <span>
              H{" "}
              <strong style={{ color: isUp ? "#10b981" : "#f43f5e" }}>
                ${displayOhlc.high.toFixed(2)}
              </strong>
            </span>
            <span>
              L{" "}
              <strong style={{ color: isUp ? "#10b981" : "#f43f5e" }}>
                ${displayOhlc.low.toFixed(2)}
              </strong>
            </span>
            <span>
              C{" "}
              <strong style={{ color: isUp ? "#10b981" : "#f43f5e" }}>
                ${displayOhlc.close.toFixed(2)}
              </strong>
            </span>
          </Stack>
        )}

        <Box
          sx={{
            position: "relative",
            width: "100%",
            height: { xs: 320, sm: 390, md: 430 },
          }}
        >
          <Box ref={containerRef} sx={{ width: "100%", height: "100%" }} />

          {candles.length === 0 && (
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
              }}
            >
              <Typography variant="body2" color="text.secondary">
                {error
                  ? "Chart unavailable for this symbol."
                  : loading
                  ? "Loading chart data..."
                  : "No chart data available."}
              </Typography>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default CandleStickGraph;
