const { Idempotency } = require("../models");

async function checkIdempotency(req, res, next) {
  const key = req.header("Idempotency-Key");
  if (!key) return next();

  const record = await Idempotency.findOne({ where: { key } });
  if (record) {
    // return stored response
    try {
      const data = JSON.parse(record.responseData);
      return res.status(200).json(data);
    } catch (err) {
      // fallback
      return res.status(200).json({});
    }
  }

  // attach key to request for later storage
  req.idempotencyKey = key;
  next();
}

async function storeIdempotency(key, responseObject) {
  if (!key) return;
  try {
    await Idempotency.create({
      key,
      responseData: JSON.stringify(responseObject),
    });
  } catch (err) {
    // ignore duplicate insert or DB errors for idempotency store
    console.warn("Failed to store idempotency key", err.message);
  }
}

module.exports = { checkIdempotency, storeIdempotency };
