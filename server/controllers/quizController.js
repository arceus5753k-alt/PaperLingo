const User = require("../models/user.js");
const { generateText } = require("../utils/gemini");

const fallbackQuestions = [
    {
        question: "What does IPO stand for?",
        options: [
            "Initial Public Offering",
            "Internal Price Order",
            "Investment Portfolio Option",
            "Initial Purchase Order",
        ],
        answer: 0,
    },
    {
        question: "What does a shareholder own?",
        options: [
            "A company's debt only",
            "A portion of a company",
            "A bank account",
            "A government bond only",
        ],
        answer: 1,
    },
    {
        question: "What generally happens when you buy a stock?",
        options: [
            "You lend money to the government",
            "You become a company employee",
            "You purchase a share of ownership",
            "You guarantee a profit",
        ],
        answer: 2,
    },
    {
        question: "What is diversification?",
        options: [
            "Investing all money in one stock",
            "Avoiding every investment",
            "Buying and selling every minute",
            "Spreading investments across different assets",
        ],
        answer: 3,
    },
    {
        question: "What does a limit order do?",
        options: [
            "Sets the maximum buy price or minimum sell price",
            "Guarantees a profit",
            "Removes all investment risk",
            "Automatically doubles your money",
        ],
        answer: 0,
    },
    {
        question: "What is a bull market?",
        options: [
            "A market with generally rising prices",
            "A market where trading is prohibited",
            "A market with only falling prices",
            "A market with guaranteed returns",
        ],
        answer: 0,
    },
    {
        question: "What is a bear market?",
        options: [
            "A market with guaranteed profits",
            "A market with generally declining prices",
            "A market that trades only bonds",
            "A market with no investors",
        ],
        answer: 1,
    },
    {
        question: "What does a dividend represent?",
        options: [
            "A brokerage account password",
            "A guaranteed stock price increase",
            "A distribution of company earnings to shareholders",
            "A fee charged on every trade",
        ],
        answer: 2,
    },
    {
        question: "What is a portfolio?",
        options: [
            "A single stock exchange",
            "A collection of investments",
            "A type of market order",
            "A company's annual tax",
        ],
        answer: 1,
    },
    {
        question: "What is a stop-loss order generally intended to do?",
        options: [
            "Guarantee a profit on every trade",
            "Increase a stock's dividend",
            "Remove all market risk",
            "Help limit losses by triggering an order at a specified price",
        ],
        answer: 3,
    },
    {
        question: "What does liquidity mean in financial markets?",
        options: [
            "How easily an asset can be bought or sold without greatly affecting its price",
            "How much tax an investor pays",
            "How many employees a company has",
            "How often a company pays dividends",
        ],
        answer: 0,
    },
    {
        question: "What is a stock exchange?",
        options: [
            "A personal savings account",
            "A place or system where securities are traded",
            "A loan agreement between friends",
            "A government-issued credit card",
        ],
        answer: 1,
    },
    {
        question: "What is diversification mainly intended to reduce?",
        options: [
            "The number of assets in a portfolio",
            "All possibility of loss",
            "Concentration risk in a portfolio",
            "The need to monitor investments",
        ],
        answer: 2,
    },
    {
        question: "What does market capitalization measure?",
        options: [
            "A company's total number of employees",
            "Its annual dividend per share only",
            "Its total daily trading volume",
            "The market value of its outstanding shares",
        ],
        answer: 3,
    },
    {
        question: "What is a brokerage?",
        options: [
            "A service that facilitates buying and selling investments",
            "A guarantee that investments will profit",
            "A type of company dividend",
            "A method for eliminating market risk",
        ],
        answer: 0,
    },
];

const shuffleArray = (items) => {
    const shuffled = [...items];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
};

const validateQuestions = (questions) => {
    return (
        Array.isArray(questions) &&
        questions.length === 5 &&
        questions.every(
            (question) =>
                question &&
                typeof question.question === "string" &&
                question.question.trim().length > 0 &&
                Array.isArray(question.options) &&
                question.options.length === 4 &&
                question.options.every(
                    (option) =>
                        typeof option === "string" &&
                        option.trim().length > 0
                ) &&
                Number.isInteger(question.answer) &&
                question.answer >= 0 &&
                question.answer < 4
        )
    );
};

const QUIZ_BUFFER_TARGET = 2;
const quizBuffer = [];
let refillPromise = null;

const QUIZ_TOPICS = [
    "order types, limit vs market orders, bid-ask spread, and liquidity",
    "portfolio diversification, asset allocation, and risk management",
    "stock valuation, P/E ratio, market capitalization, and dividends",
    "bull and bear markets, volatility, stop-loss, and margin",
    "ETFs, index funds, IPOs, earnings reports, and compounding",
];

const generateQuestionsFromGemini = async () => {
    const topicHint = QUIZ_TOPICS[Math.floor(Math.random() * QUIZ_TOPICS.length)];
    const prompt = `Create 5 concise multiple-choice quiz questions about ${topicHint} for a stock market learning app.
Return valid JSON only:
{"questions":[{"question":"...","options":["A","B","C","D"],"answer":0}]}
Rules:
- Exactly 5 unique questions, 4 non-empty options each, 1 correct answer.
- "answer" is the 0-based index (0-3).
- Educational and factually accurate; never ask about live stock prices.`;

    const text = await generateText({
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            maxOutputTokens: 900,
            temperature: 0.8,
        },
        timeoutMs: 9000,
    });

    const quizData = JSON.parse(text);

    if (!validateQuestions(quizData.questions)) {
        throw new Error("Gemini returned invalid question data.");
    }

    return quizData.questions;
};

const refillQuizBuffer = () => {
    if (refillPromise || quizBuffer.length >= QUIZ_BUFFER_TARGET) {
        return;
    }

    refillPromise = (async () => {
        try {
            while (quizBuffer.length < QUIZ_BUFFER_TARGET) {
                const questions = await generateQuestionsFromGemini();
                quizBuffer.push(questions);
            }
        } catch (error) {
            console.warn("Background quiz pre-warm skipped:", error.message);
        } finally {
            refillPromise = null;
        }
    })();
};

const generateQuizQuestions = async (req, res) => {
    try {
        let questions = quizBuffer.shift();

        if (!questions) {
            try {
                questions = await generateQuestionsFromGemini();
            } catch (error) {
                console.warn("Gemini unavailable; using fallback questions:", error.message);
                questions = shuffleArray(fallbackQuestions).slice(0, 5);
            }
        }

        // Warm the next AI quiz in the background so subsequent starts are instant.
        refillQuizBuffer();

        // Answers stay on the server until the quiz is submitted.
        await User.updateOne(
            { _id: req.user._id },
            { $set: { quizAnswers: questions.map((q) => q.answer) } }
        );

        return res.status(200).json({
            questions: questions.map(({ question, options }) => ({ question, options })),
        });
    } catch (error) {
        console.error("Quiz generation failed:", error.message);

        return res.status(500).json({
            message: "Unable to load quiz questions. Please try again.",
        });
    }
};

const convertPoints = async (req, res) => {
    try {
        const { answers } = req.body;

        if (!Array.isArray(answers)) {
            return res.status(400).json({ message: "Quiz answers are required." });
        }

        // Reading and clearing in one step means a quiz can be rewarded only once.
        const before = await User.findOneAndUpdate(
            { _id: req.user._id, "quizAnswers.0": { $exists: true } },
            { $set: { quizAnswers: [] } },
            { projection: "+quizAnswers" }
        );

        if (!before) {
            return res.status(400).json({
                message: "This quiz was already submitted. Start a new one.",
            });
        }

        const correctAnswers = [...before.quizAnswers];
        const score = correctAnswers.filter((answer, i) => answers[i] === answer).length;

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { $inc: { points: score, balance: score * 100 } },
            { new: true }
        );

        return res.status(200).json({
            score,
            correctAnswers,
            points: user.points,
            balance: user.balance,
        });
    } catch (error) {
        console.error("Error adding quiz points:", error);
        return res.status(500).json({ message: "Failed to add quiz points." });
    }
};

const getUserQuizInfo = async (req, res) => {
    try {
        const user = await User.findById(req.user.id, "points balance");

        if (!user) {
            return res.status(404).json({
                message: "User not found.",
            });
        }

        return res.status(200).json({
            points: user.points || 0,
            balance: user.balance || 0,
        });
    } catch (error) {
        console.error("Error fetching quiz information:", error);

        return res.status(500).json({
            message: "Failed to fetch quiz information.",
        });
    }
};

module.exports = {
    generateQuizQuestions,
    convertPoints,
    getUserQuizInfo,
};