import React, { useEffect, useState } from "react";
import { Box, Grid, Skeleton, Typography } from "@mui/material";
import NewsList from "./NewsList";
import { fetchNews } from "../../api/homeApi";

const News = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const getNews = async () => {
      setLoading(true);
      setError("");
      try {
        const articles = await fetchNews();
        setNews(Array.isArray(articles) ? articles : []);
      } catch {
        setError("Financial news is temporarily unavailable.");
      } finally {
        setLoading(false);
      }
    };
    getNews();
  }, []);

  return (
    <Box>
      <Box sx={{ mb: 2 }}>
        <Typography variant="h3">Latest Market News</Typography>

        <Typography variant="body2" color="text.secondary">
          Curated finance headlines to inform your paper trades
        </Typography>

      </Box>

      {loading ? (
        <Grid container spacing={2}>
          {[0, 1, 2, 3].map((idx) => (
            <Grid item xs={12} lg={6} key={idx}>
              <Skeleton variant="rounded" height={128} sx={{ borderRadius: 3 }} />

            </Grid>

          ))}
        </Grid>

      ) : error ? (
        <Typography color="text.secondary">{error}</Typography>

      ) : (
        <NewsList articles={news} />

      )}
    </Box>

  );
};

export default News;
