const buckets = new Map(); // partnerId -> { tokens, lastRefill }

function rateLimiter(options = {}) {
  const refillIntervalMs = options.refillIntervalMs || 60 * 1000; // 1 minute

  return (req, res, next) => {
    const partner = req.partner;
    if (!partner)
      return res
        .status(500)
        .json({ error: "Partner missing for rate limiter" });

    const capacity = partner.rateLimitPerMinute || 600; // default
    const now = Date.now();
    let bucket = buckets.get(partner.id);
    if (!bucket) {
      bucket = { tokens: capacity, lastRefill: now };
      buckets.set(partner.id, bucket);
    }

    // Refill logic (per minute)
    const elapsed = now - bucket.lastRefill;
    if (elapsed > 0) {
      const refillTokens = Math.floor((elapsed / refillIntervalMs) * capacity);
      if (refillTokens > 0) {
        bucket.tokens = Math.min(capacity, bucket.tokens + refillTokens);
        bucket.lastRefill = now;
      }
    }

    if (bucket.tokens <= 0) {
      return res.status(429).json({ error: "Rate limit exceeded" });
    }

    bucket.tokens -= 1;
    next();
  };
}

module.exports = { rateLimiter };
