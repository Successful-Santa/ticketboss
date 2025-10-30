const express = require("express");
const { sequelize, Event, Partner } = require("./models");
const reservationsRoute = require("./routes/reservations");
const { setupSwagger } = require("./swagger");
const { startHoldCleaner } = require("./jobs/holdCleaner");

const app = express();
app.use(express.json());

// Routes
app.use("/reservations", reservationsRoute);

// Swagger docs
setupSwagger(app);

const PORT = process.env.PORT || 3000;

async function init() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    // Seed event if not exists
    const existing = await Event.findByPk("node-meetup-2025");
    if (!existing) {
      await Event.create({
        eventId: "node-meetup-2025",
        name: "Node.js Meet-up",
        totalSeats: 500,
        availableSeats: 500,
        version: 0,
      });
      console.log("✅ Seeded event node-meetup-2025");
    }

    // Seed a partner for testing
    const demoPartner = await Partner.findOne({
      where: { name: "demo-partner" },
    });
    if (!demoPartner) {
      await Partner.create({
        name: "demo-partner",
        apiKey: "demo-api-key-123",
      });
      console.log("🔑 Seeded demo partner with API key: demo-api-key-123");
    }

    // Start background hold cleaner
    startHoldCleaner();

    app.listen(PORT, () =>
      console.log(`🚀 TicketBoss API listening on port ${PORT}`)
    );
  } catch (err) {
    console.error("Failed to start app", err);
    process.exit(1);
  }
}

init();
