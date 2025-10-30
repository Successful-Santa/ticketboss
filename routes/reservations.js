const express = require("express");
const router = express.Router();
const controller = require("../controllers/reservationController");
const { apiKeyAuth } = require("../middleware/auth");
const { rateLimiter } = require("../middleware/rateLimiter");
const { checkIdempotency } = require("../middleware/idempotency");

/**
 * @openapi
 * /reservations:
 *   post:
 *     summary: Create a reservation or hold
 *     parameters: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               partnerId:
 *                 type: string
 *               seats:
 *                 type: integer
 *               holdDurationSeconds:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Created
 */
router.post(
  "/",
  apiKeyAuth,
  rateLimiter(),
  checkIdempotency,
  controller.createReservation
);
router.delete(
  "/:reservationId",
  apiKeyAuth,
  rateLimiter(),
  controller.cancelReservation
);
router.get("/", apiKeyAuth, controller.getSummary);

module.exports = router;
