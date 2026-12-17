const express = require("express");

const {
    getNews,
    getTopGainersLosers,
    searchStocks,
    getStockIntraday
} = require("../controllers/homeController");

const { rateLimit } = require("../utils/rateLimit");

const router = express.Router();

const marketLimit = rateLimit({ windowMs: 60 * 1000, max: 40 });

router.get("/news", getNews);

router.get("/top-gainers-losers", getTopGainersLosers);

router.get("/search", marketLimit, searchStocks);

router.get("/intraday", marketLimit, getStockIntraday);

module.exports = router;