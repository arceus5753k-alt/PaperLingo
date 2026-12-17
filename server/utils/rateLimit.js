// Small in-memory rate limiter. Counts reset when the server restarts.
function rateLimit({ windowMs, max, keyOf = (req) => req.ip }) {
  const hits = new Map();

  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(key);
    }
  }, windowMs).unref();

  return (req, res, next) => {
    const now = Date.now();
    const key = String(keyOf(req));
    let entry = hits.get(key);

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }

    entry.count += 1;

    if (entry.count > max) {
      return res.status(429).json({
        message: "Too many requests. Please wait a few minutes and try again.",
      });
    }

    return next();
  };
}

module.exports = { rateLimit };
