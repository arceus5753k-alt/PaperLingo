const Transaction = require("../models/transaction.js");
const User = require("../models/user.js");
const { format } = require("date-fns");
const { getLatestClose } = require("../service/homeService");

exports.getTransactionHistory = async (req, res) => {
    try {
        const transactions = await Transaction.find({
            userId: req.user._id,
        }).sort({ dateTime: -1 });

        const formattedTransactions = transactions.map((transaction) => ({
            ...transaction._doc,
            dateTime: format(transaction.dateTime, "yyyy-MM-dd, HH:mm:ss"),
            pricePerShare: parseFloat(transaction.pricePerShare).toFixed(2),
            totalTransactionValue: parseFloat(transaction.totalTransactionValue).toFixed(2),
        }));

        res.status(200).json({ transactions: formattedTransactions });
    } catch (error) {
        console.error("Transaction history error:", error);
        res.status(500).json({ message: "Could not load transaction history." });
    }
};

const SYMBOL_PATTERN = /^[A-Z0-9.\-^=&]{1,20}$/;
const MAX_QUANTITY = 100000;

const toSymbol = (value) => {
    const symbol = typeof value === "string" ? value.trim().toUpperCase() : "";
    return SYMBOL_PATTERN.test(symbol) ? symbol : "";
};

const getHoldings = async (userId, symbol) => {
    const transactions = await Transaction.find({ userId, stockName: symbol })
        .select("transactionType quantity")
        .lean();

    return transactions.reduce(
        (total, t) => total + (t.transactionType === "Buy" ? t.quantity : -t.quantity),
        0
    );
};

// Runs one trade at a time per user, so two quick clicks cannot spend or sell twice.
const queues = new Map();
const withUserLock = (userId, task) => {
    const key = String(userId);
    const run = (queues.get(key) || Promise.resolve()).then(task, task);
    const tail = run.catch(() => {});

    queues.set(key, tail);
    tail.then(() => {
        if (queues.get(key) === tail) queues.delete(key);
    });

    return run;
};

exports.getStockBalance = async (req, res) => {
    try {
        const symbol = toSymbol(req.query.ticker);

        if (!symbol) {
            return res.status(400).json({ message: "Invalid stock ticker" });
        }

        return res.status(200).json({
            stock: symbol,
            totalQuantity: await getHoldings(req.user._id, symbol),
        });
    } catch (error) {
        console.error("Error fetching stock summary:", error);
        return res.status(500).json({ message: "Error fetching stock summary" });
    }
};

exports.addTransaction = async (req, res) => {
    const userId = req.user._id;
    const { transactionType } = req.body;
    const symbol = toSymbol(req.body.stockName);
    const quantity = req.body.quantity;

    if (!["Buy", "Sell"].includes(transactionType)) {
        return res.status(400).json({ message: "Invalid transaction type" });
    }

    if (!symbol) {
        return res.status(400).json({ message: "Invalid stock ticker" });
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
        return res.status(400).json({ message: "Quantity must be a whole number of 1 or more" });
    }

    // The price always comes from the server, never from the browser.
    let pricePerShare;
    try {
        pricePerShare = await getLatestClose(symbol);
    } catch (error) {
        console.error("Price lookup failed:", error.message);
        return res.status(503).json({ message: "Stock price is unavailable. Please try again." });
    }

    const totalTransactionValue = Math.round(quantity * pricePerShare * 100) / 100;

    try {
        await withUserLock(userId, async () => {
            if (transactionType === "Sell" && (await getHoldings(userId, symbol)) < quantity) {
                return res.status(400).json({ message: "You do not own enough shares to sell" });
            }

            const isBuy = transactionType === "Buy";
            const user = await User.findOneAndUpdate(
                isBuy
                    ? { _id: userId, balance: { $gte: totalTransactionValue } }
                    : { _id: userId },
                { $inc: { balance: isBuy ? -totalTransactionValue : totalTransactionValue } },
                { new: true }
            );

            if (!user) {
                return res.status(400).json({ message: "Insufficient balance for this transaction" });
            }

            try {
                const transaction = await Transaction.create({
                    userId,
                    stockName: symbol,
                    transactionType,
                    quantity,
                    pricePerShare,
                    totalTransactionValue,
                });

                return res.status(200).json({ transaction, updatedBalance: user.balance });
            } catch (error) {
                // Undo the balance change if the trade could not be recorded.
                await User.updateOne(
                    { _id: userId },
                    { $inc: { balance: isBuy ? totalTransactionValue : -totalTransactionValue } }
                );
                throw error;
            }
        });
    } catch (error) {
        console.error("Transaction error:", error);
        return res.status(500).json({ message: "Could not complete the transaction" });
    }
};
