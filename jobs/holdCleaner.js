const { Reservation, Event, sequelize } = require("../models");

function startHoldCleaner() {
  // Run every 5 seconds to release expired holds
  setInterval(async () => {
    const t = await sequelize.transaction();
    try {
      const now = new Date();
      const expired = await Reservation.findAll({
        where: {
          status: "held",
          expiresAt: { [require("sequelize").Op.lte]: now },
        },
        transaction: t,
      });
      for (const r of expired) {
        const event = await Event.findByPk(r.eventId, { transaction: t });
        if (event) {
          event.availableSeats += r.seats;
          event.version += 1;
          await event.save({ transaction: t });
        }
        r.status = "cancelled";
        await r.save({ transaction: t });
        console.log(`Released expired hold ${r.reservationId}`);
      }
      await t.commit();
    } catch (err) {
      await t.rollback();
      // ignore errors but log
      console.error("holdCleaner error", err.message);
    }
  }, 5000);
}

module.exports = { startHoldCleaner };
