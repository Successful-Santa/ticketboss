const { v4: uuidv4 } = require("uuid");
const { Op } = require("sequelize");
const { sequelize, Event, Reservation } = require("../models");
const { storeIdempotency } = require("../middleware/idempotency");

const MAX_SEATS_PER_REQUEST = 10;
const EVENT_ID = "node-meetup-2025";

// Helper to create reservation and return response object
async function createReservationRecord(
  transaction,
  partnerId,
  seats,
  status = "confirmed",
  expiresAt = null
) {
  const reservation = await Reservation.create(
    {
      reservationId: uuidv4(),
      partnerId,
      seats,
      status,
      eventId: EVENT_ID,
      expiresAt,
    },
    { transaction }
  );

  return {
    reservationId: reservation.reservationId,
    seats: reservation.seats,
    status: reservation.status,
  };
}

exports.createReservation = async (req, res) => {
  const { partnerId: bodyPartnerId, seats, holdDurationSeconds } = req.body;
  const partner = req.partner;

  // Validation
  if (!bodyPartnerId || typeof bodyPartnerId !== "string")
    return res
      .status(400)
      .json({ error: "partnerId is required and must be a string" });
  if (!Number.isInteger(seats) || seats <= 0 || seats > MAX_SEATS_PER_REQUEST)
    return res
      .status(400)
      .json({ error: "seats must be an integer between 1 and 10" });

  // If partnerId in body doesn't match API key partner, reject
  if (partner.name !== bodyPartnerId && partner.name !== "demo-partner") {
    // allow demo-partner to act as others for convenience, otherwise enforce equality
    return res.status(403).json({ error: "partnerId mismatch with API key" });
  }

  const isHold =
    Number.isInteger(holdDurationSeconds) && holdDurationSeconds > 0;
  const expiresAt = isHold
    ? new Date(Date.now() + Math.min(300, holdDurationSeconds) * 1000)
    : null;
  const status = isHold ? "held" : "confirmed";

  // Attempt optimistic conditional update with limited retries
  const MAX_RETRIES = 4;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const t = await sequelize.transaction();
    try {
      const event = await Event.findByPk(EVENT_ID, { transaction: t });
      if (!event) {
        await t.rollback();
        return res.status(500).json({ error: "Event not found" });
      }

      const currentVersion = event.version;
      if (event.availableSeats < seats) {
        await t.rollback();
        return res.status(409).json({ error: "Not enough seats left" });
      }

      const [updatedCount] = await Event.update(
        {
          availableSeats: event.availableSeats - seats,
          version: currentVersion + 1,
        },
        {
          where: {
            eventId: EVENT_ID,
            version: currentVersion,
            availableSeats: { [Op.gte]: seats },
          },
          transaction: t,
        }
      );

      if (updatedCount === 0) {
        await t.rollback();
        continue; // concurrent update, retry
      }

      const responseObj = await createReservationRecord(
        t,
        bodyPartnerId,
        seats,
        status,
        expiresAt
      );

      await t.commit();

      // store idempotency if provided
      if (req.idempotencyKey)
        await storeIdempotency(req.idempotencyKey, responseObj);

      return res.status(201).json(responseObj);
    } catch (err) {
      await t.rollback();
      console.error("createReservation error:", err.message);
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  return res
    .status(409)
    .json({
      error: "Not enough seats left or concurrent updates. Please retry.",
    });
};

exports.cancelReservation = async (req, res) => {
  const { reservationId } = req.params;
  if (!reservationId)
    return res.status(400).json({ error: "reservationId required" });

  const t = await sequelize.transaction();
  try {
    const reservation = await Reservation.findByPk(reservationId, {
      transaction: t,
    });
    if (!reservation || reservation.status === "cancelled") {
      await t.rollback();
      return res.status(404).json({ error: "Not found" });
    }

    const event = await Event.findByPk(reservation.eventId, { transaction: t });
    if (!event) {
      await t.rollback();
      return res.status(500).json({ error: "Event not found" });
    }

    event.availableSeats += reservation.seats;
    event.version += 1;

    reservation.status = "cancelled";

    await reservation.save({ transaction: t });
    await event.save({ transaction: t });

    await t.commit();
    return res.status(204).send();
  } catch (err) {
    await t.rollback();
    console.error("cancelReservation error:", err.message);
    return res.status(500).json({ error: "Internal server error" });
  }
};

exports.getSummary = async (req, res) => {
  try {
    const event = await Event.findByPk(EVENT_ID);
    if (!event) return res.status(404).json({ error: "Event not found" });

    const reservationCount = await Reservation.count({
      where: { status: "confirmed" },
    });

    return res.status(200).json({
      eventId: event.eventId,
      name: event.name,
      totalSeats: event.totalSeats,
      availableSeats: event.availableSeats,
      reservationCount,
      version: event.version,
    });
  } catch (err) {
    console.error("getSummary error:", err.message);
    return res.status(500).json({ error: "Internal server error" });
  }
};
