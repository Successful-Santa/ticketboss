// Fires many concurrent reservation requests to validate optimistic concurrency
const fetch = require("node-fetch");
const { v4: uuidv4 } = require("uuid");

const CONCURRENCY = 100; // number of parallel requests
const SEATS_PER_REQ = 5;
const URL = "http://localhost:3000/reservations/";
const API_KEY = "demo-api-key-123";

async function sendRequest(i) {
  const body = { partnerId: "load-tester", seats: SEATS_PER_REQ };
  try {
    const res = await fetch(URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
        "Idempotency-Key": uuidv4(),
      },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    return { status: res.status, body: json };
  } catch (err) {
    return { status: 0, error: err.message };
  }
}

(async () => {
  const promises = [];
  for (let i = 0; i < CONCURRENCY; i++) promises.push(sendRequest(i));
  const results = await Promise.all(promises);

  const summary = results.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {});

  console.log("Load test summary:", summary);
  console.log("Sample results:", results.slice(0, 10));
})();
