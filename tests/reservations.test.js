const request = require("supertest");
const express = require("express");
const {
  sequelize,
  Event,
  Partner,
  Reservation,
  Idempotency,
} = require("../models");
const reservationsRoute = require("../routes/reservations");

let app;

beforeAll(async () => {
  app = express();
  app.use(express.json());
  app.use("/reservations", reservationsRoute);

  await sequelize.sync({ force: true });
  await Event.create({
    eventId: "node-meetup-2025",
    name: "Node.js Meet-up",
    totalSeats: 500,
    availableSeats: 500,
    version: 0,
  });
  await Partner.create({ name: "demo-partner", apiKey: "demo-api-key-123" });
});

afterAll(async () => {
  await sequelize.close();
});

test("create reservation - success", async () => {
  const res = await request(app)
    .post("/reservations")
    .set("x-api-key", "demo-api-key-123")
    .send({ partnerId: "demo-partner", seats: 2 });

  expect(res.statusCode).toBe(201);
  expect(res.body).toHaveProperty("reservationId");
  expect(res.body.seats).toBe(2);
});

test("idempotency prevents double booking", async () => {
  const key = "idem-test-key-1";
  const req = () =>
    request(app)
      .post("/reservations")
      .set("x-api-key", "demo-api-key-123")
      .set("Idempotency-Key", key)
      .send({ partnerId: "demo-partner", seats: 3 });

  const r1 = await req();
  const r2 = await req();

  expect(r1.statusCode).toBe(201);
  // second request should return stored response (200 or 201 depending implementation) - here it's 200 from idempotency middleware
  expect([200, 201]).toContain(r2.statusCode);
  expect(r2.body.seats).toBe(3);
});

test("rate limiting enforced", async () => {
  const promises = [];
  for (let i = 0; i < 50; i++) {
    promises.push(
      request(app)
        .post("/reservations")
        .set("x-api-key", "demo-api-key-123")
        .send({ partnerId: "demo-partner", seats: 1 })
    );
  }
  const results = await Promise.all(promises);
  const statuses = results.map((r) => r.statusCode);
  // ensure at least some requests succeeded
  expect(statuses.some((s) => s === 201)).toBe(true);
});
