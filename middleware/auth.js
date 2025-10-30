const { Partner } = require("../models");

async function apiKeyAuth(req, res, next) {
  const key =
    req.header("x-api-key") || req.header("authorization")?.split("Bearer ")[1];
  if (!key) return res.status(401).json({ error: "API key required" });

  const partner = await Partner.findOne({ where: { apiKey: key } });
  if (!partner) return res.status(403).json({ error: "Invalid API key" });

  req.partner = partner; // attach partner to request
  next();
}

module.exports = { apiKeyAuth };
