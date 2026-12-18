import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardMedia,
  Chip,
  Typography,
  Box,
  useTheme,
} from "@mui/material";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";

const NewsArticle = ({ article, delay = 0 }) => {
  const theme = useTheme();
  const [imageError, setImageError] = useState(false);

  const title = article?.title || "Untitled article";
  const sourceName =
    typeof article?.source === "string"
      ? article.source
      : article?.source?._ || "Market News";

  const imageUrl =
    article?.banner_image || article?.image || article?.thumbnail || "";

  const publishedAt = article?.time_published;
  const formattedDate = publishedAt
    ? (() => {
        const value = String(publishedAt);
        const match = value.match(
          /^(\d{4})(\d{2})(\d{2})T?(\d{2})?(\d{2})?(\d{2})?/
        );
        if (!match) return value;

        const [, year, month, day, hour, minute] = match;
        const date = new Date(
          Number(year),
          Number(month) - 1,
          Number(day),
          Number(hour || 0),
          Number(minute || 0)
        );
        return date.toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
      })()
    : "";

  return (
    <Card
      sx={{
        display: "flex",
        alignItems: "stretch",
        height: "100%",
        transition: "transform 0.2s ease, border-color 0.2s ease",
        animation: "fadeIn 0.35s ease both",
        animationDelay: `${Math.min(delay, 0.35)}s`,
        "&:hover": {
          transform: "translateY(-2px)",
          borderColor: theme.palette.primary.main,
        },
        "@keyframes fadeIn": {
          from: { opacity: 0, transform: "translateY(8px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
      }}
    >
      <CardContent
        sx={{
          flex: 1,
          minWidth: 0,
          p: 2.25,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 1.25,
          "&:last-child": { pb: 2.25 },
        }}
      >
        <Box>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
              mb: 1,
            }}
          >
            <Chip
              label={sourceName}
              size="small"
              sx={{
                height: 22,
                fontSize: "0.72rem",
                bgcolor: theme.palette.primary.light,
                color: theme.palette.primary.main,
              }}
            />

            {formattedDate && (
              <Typography variant="caption" color="text.secondary">
                {formattedDate}
              </Typography>

            )}
          </Box>

          <Typography
            component={article?.url ? "a" : "div"}
            href={article?.url || undefined}
            target={article?.url ? "_blank" : undefined}
            rel={article?.url ? "noopener noreferrer" : undefined}
            variant="h6"
            sx={{
              color: "text.primary",
              textDecoration: "none",
              fontWeight: 700,
              lineHeight: 1.4,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              "&:hover": article?.url
                ? { color: theme.palette.primary.main }
                : undefined,
            }}
          >
            {title}
          </Typography>

          {article?.summary && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                mt: 0.75,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {article.summary}
            </Typography>

          )}
        </Box>

        {article?.url && (
          <Typography
            component="a"
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            variant="caption"
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 0.5,
              color: theme.palette.primary.main,
              fontWeight: 600,
              textDecoration: "none",
              width: "fit-content",
            }}
          >
            Read article <OpenInNewRoundedIcon sx={{ fontSize: 13 }} />

          </Typography>

        )}
      </CardContent>

      {imageUrl && !imageError && (
        <Box
          sx={{
            width: 120,
            minWidth: 120,
            p: 1.25,
            display: { xs: "none", sm: "flex" },
            alignItems: "center",
          }}
        >
          <CardMedia
            component="img"
            image={imageUrl}
            alt={title}
            onError={() => setImageError(true)}
            sx={{
              width: "100%",
              height: 100,
              objectFit: "cover",
              borderRadius: 2,
            }}
          />

        </Box>

      )}
    </Card>

  );
};

export default NewsArticle;
