import test from "node:test";
import assert from "node:assert/strict";
import app from "../server/app.js";

test("API applies security headers, serves health, and enforces CORS", async (context) => {
  const server = app.listen(0);
  context.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  await new Promise((resolve) => server.once("listening", resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const healthResponse = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: "http://localhost:5173" },
  });
  assert.equal(healthResponse.status, 200);
  assert.equal(healthResponse.headers.get("x-content-type-options"), "nosniff");
  assert.equal(healthResponse.headers.get("access-control-allow-origin"), "http://localhost:5173");
  assert.deepEqual(await healthResponse.json(), { status: "ok" });

  const deniedResponse = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: "https://not-allowed.example" },
  });
  assert.equal(deniedResponse.status, 403);
  assert.equal(deniedResponse.headers.get("access-control-allow-origin"), null);
  assert.deepEqual(await deniedResponse.json(), {
    error: { code: "ORIGIN_NOT_ALLOWED", message: "This origin is not allowed." },
  });

  const invalidBodyResponse = await fetch(`${baseUrl}/api/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "x", project: "Website", assignee: "Jordan", dueDate: "2026-12-10" }),
  });
  assert.equal(invalidBodyResponse.status, 400);
  assert.equal((await invalidBodyResponse.json()).error.code, "VALIDATION_ERROR");
});
