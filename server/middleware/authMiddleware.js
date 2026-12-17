const jwt = require("jsonwebtoken");
const User = require("../models/user.js");

exports.protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer")
    ) {
        token = req.headers.authorization.split(" ")[1];
    }


    if (!token) {
        return res.status(401).json({ message: "Not authorized 1" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // A password-reset token must not work as a login token.
        if (decoded.purpose) {
            return res.status(401).json({ message: "Not authorized" });
        }

        req.user = await User.findById(decoded.id).select("-password");

        if (!req.user) {
            return res.status(401).json({ message: "Account not found" });
        }

        const changedAt = req.user.passwordChangedAt;

        // Changing the password signs out every older session.
        if (changedAt && decoded.iat < Math.floor(changedAt.getTime() / 1000)) {
            return res.status(401).json({ message: "Session expired. Please sign in again." });
        }

        next();
    } catch (error) {
        console.error("Error verifying token:", error.message); 

        res.status(401).json({ message: "Not authorized 2" });
    }
};
