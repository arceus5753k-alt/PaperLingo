require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const authRoutes = require("./routes/authRoutes");
const homeRoutes = require("./routes/homeRoutes");
const portfolioRoutes = require("./routes/portfolioRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const quizRoutes = require("./routes/quizRoutes");
const chatRoutes = require("./routes/chatRoutes");

const app = express();

app.set("trust proxy", 1);
app.disable("x-powered-by");

const envOrigins = (process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "https://paper-lingo-iota.vercel.app",
    ...envOrigins,
];

app.use(
    cors({
        origin: function (origin, callback) {

            if (!origin) {
                return callback(null, true);
            }

            const isAllowed =
                allowedOrigins.includes(origin) ||
                /^https:\/\/paper-lingo-[a-z0-9-]+-arceus5753k-alts-projects\.vercel\.app$/.test(
                    origin
                );

            if (isAllowed) {
                return callback(null, true);
            }

            console.error("CORS blocked origin:", origin);

            const error = new Error("Origin not allowed by CORS");
            error.status = 403;
            return callback(error);
        },
        credentials: true,
        methods: [
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
            "OPTIONS",
        ],
        allowedHeaders: [
            "Content-Type",
            "Authorization",
        ],
    })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.use("/api/auth", authRoutes);
app.use("/api/home", homeRoutes);
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/transaction", transactionRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/chat", chatRoutes);

app.get("/", (req, res) => {
    res.json({
        status: "ok",
        message: "PaperLingo server is running",
    });
});

app.get("/api/health", (req, res) => {
    res.json({
        status: "ok",
        dbState: mongoose.connection.readyState === 1 ? "connected" : "connecting",
    });
});

app.use((err, req, res, next) => {
    if (err.type === "entity.too.large" || err.status === 413) {
        return res.status(413).json({
            message:
                "Profile-picture upload is too large. Please choose a smaller image.",
        });
    }

    console.error("Server error:", err);

    return res.status(err.status || 500).json({
        message: "An unexpected server error occurred.",
    });
});

const PORT = Number(process.env.PORT) || 8000;

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.error("Missing required environment variables (MONGO_URI or JWT_SECRET).");
    process.exit(1);
}

if (require.main === module) {
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`Server started on port: ${PORT}`);
    });
}

mongoose
    .connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 10000,
    })
    .then(() => {
        console.log("DB Connected");
    })
    .catch((error) => {
        console.error("MongoDB connection error:", error.message);
    });

module.exports = app;