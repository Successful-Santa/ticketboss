# 🎟️ TicketBoss — Real-Time Event Ticketing API

> **Built for the Powerplay Internship assignment**  
> A high-concurrency, developer-friendly ticketing API that ensures **no overselling**, **instant responses**, and **production-level robustness**.

---

## 🚀 Overview

**TicketBoss** is a lightweight but powerful event-ticketing API that supports:
- **Real-time seat reservations** with optimistic concurrency
- **Instant confirmation/denial** — no async queuing
- **Strong validation, partner authentication, and retry safety**
- **Extensible architecture** ready for production environments

This project simulates a live ticketing backend for a **Node.js Tech Meetup (500 seats)**, designed to prevent overbooking even under extreme concurrency.

---

## ✨ Features

| # | Feature | Description |
|---|----------|-------------|
| 1️⃣ | **Optimistic Concurrency Control** | Ensures seat counts remain accurate under concurrent reservations. |
| 2️⃣ | **API Key Authentication** | Each partner authenticates using their unique API key. |
| 3️⃣ | **Rate Limiting per Partner** | Prevents abuse and guarantees fairness under load. |
| 4️⃣ | **Idempotency Keys** | Guarantees that repeated POSTs (due to retries) won’t double-book. |
| 5️⃣ | **Temporary Holds** | Partners can place short-lived seat holds before confirming. |
| 6️⃣ | **Swagger Docs (OpenAPI 3.0)** | Interactive, developer-friendly documentation. |
| 7️⃣ | **Automated Tests (Jest + Supertest)** | Full test coverage for major flows. |
| 8️⃣ | **Load Testing Script** | Validates no overselling during concurrent access. |
| 9️⃣ | **Detailed Validation & Error Handling** | Clear, RESTful, and predictable responses. |
| 🔟 | **Clean, Modular Architecture** | Follows Node.js best practices and separation of concerns. |

---

## 🧠 Technical Highlights

| Area | Decision | Reason |
|------|-----------|--------|
| **Architecture** | Layered MVC (Models, Controllers, Routes, Middleware) | Clean separation for scalability |
| **Database** | SQLite (via Sequelize ORM) | Lightweight, transactional, portable |
| **Concurrency Strategy** | Optimistic Locking (version increments) | Prevents race conditions and overselling |
| **Authentication** | Partner-based API Keys | Simple and effective multi-tenant model |
| **Rate Limiting** | In-memory token bucket per partner | Protects system integrity |
| **Idempotency Handling** | Persistent request tracking | Makes retries 100% safe |
| **Documentation** | Swagger UI at `/docs` | Developer-friendly API exploration |
| **Testing** | Jest + Supertest | Ensures correctness and reliability |
| **Load Validation** | Custom concurrent test script | Proves no overselling occurs |

---

## 🧩 Project Structure
ticketboss/
├── controllers/
│ └── reservationController.js
├── jobs/
│ └── holdCleaner.js
├── middleware/
│ ├── auth.js
│ ├── rateLimiter.js
│ └── idempotency.js
├── models/
│ ├── event.js
│ ├── reservation.js
│ ├── partner.js
│ ├── idempotency.js
│ └── index.js
├── routes/
│ └── reservations.js
├── tests/
│ └── reservations.test.js
├── swagger.js
├── loadtest.js
├── server.js
├── package.json
└── README.md

2️⃣ Start the Server
npm run dev


✅ You’ll see:

✅ Seeded event node-meetup-2025
🔑 Seeded demo partner with API key: demo-api-key-123
🚀 TicketBoss API listening on port 3000

3️⃣ Test the API

Use the following API key in all requests:

x-api-key: demo-api-key-123

📘 API Documentation
1️⃣ POST /reservations/

Create a new seat reservation (max 10 seats per request).

Request:
{
  "partnerId": "demo-partner",
  "seats": 3
}


Optional headers:

Idempotency-Key: to ensure retries are safe

holdDurationSeconds: to create temporary holds (max 300s)

Responses:

201 Created

{
  "reservationId": "a1b2c3d4",
  "seats": 3,
  "status": "confirmed"
}


409 Conflict

{ "error": "Not enough seats left" }


400 Bad Request

{ "error": "Seats must be between 1 and 10" }

2️⃣ DELETE /reservations/:reservationId

Cancel an existing reservation and return seats to the pool.

204 No Content → Success
404 Not Found → Invalid or already cancelled reservation

3️⃣ GET /reservations/

Fetch the current event summary.

200 OK

{
  "eventId": "node-meetup-2025",
  "name": "Node.js Meet-up",
  "totalSeats": 500,
  "availableSeats": 475,
  "reservationCount": 25,
  "version": 5
}

4️⃣ GET /docs

Open the interactive Swagger UI to test APIs directly from your browser.

🧪 Testing

Run automated tests using Jest and Supertest:

npm test


Covers:

Reservation creation

Validation (seat limits, partner ID)

Idempotency key correctness

Cancellations

Rate-limiting behavior

⚡ Load Testing

Run a simple load test that fires concurrent requests:

npm run loadtest


✅ This confirms:

No overselling

Concurrency safety

Stable average latency

🔑 Authentication & Rate Limits

Each partner authenticates via:

x-api-key: <partner-api-key>


Default rate limit: 500 requests/minute per partner

Exceeding limit returns:

{ "error": "Rate limit exceeded" }

⏱️ Temporary Seat Holds

Partners can hold seats for a few minutes before confirming payment.

Example:

{
  "partnerId": "demo-partner",
  "seats": 2,
  "holdDurationSeconds": 120
}


Seats auto-expire and return to the pool after holdDurationSeconds.

📊 Event Summary Snapshot

Before Reservations

availableSeats: 500
version: 0


After 3 confirmed reservations

availableSeats: 497
version: 3


After cancellation

availableSeats: 500
version: 4

🧠 Design Decisions & Assumptions

No Over-Selling Guarantee — Every reservation operation rechecks the version and updates atomically.

Instant Responses — No background queueing; concurrency handled inline via transactions.

Partner-Scoped Fairness — API keys + rate limiting ensure fair usage among multiple integrators.

Data Persistence — SQLite chosen for portability; can easily migrate to Postgres/MySQL.

Testability & Extensibility — Modular structure enables easy addition of multiple events or payment flows.
