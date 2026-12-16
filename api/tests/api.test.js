import assert from "node:assert/strict";
import http from "node:http";
import { PassThrough } from "node:stream";
import { after, describe, it } from "node:test";

// Provide safe fallback DB config for environments without api/.env during route/validation tests.
process.env.PGHOST ??= "localhost";
process.env.PGPORT ??= "5432";
process.env.PGDATABASE ??= "Booking";
process.env.PGUSER ??= "postgres";
process.env.PGPASSWORD ??= "test-only-placeholder";
process.env.JWT_SECRET ??= "test-only-jwt-secret-with-at-least-32-chars";

const { createApp } = await import("../src/app.js");
const { pool } = await import("../src/config/database.js");
const {
  assertAdminResource,
  validateCreateHotelBody,
  validateCreateRoomBody,
  validateCreateUserBody,
  validateUploadBody,
} = await import("../src/validators/admin.validator.js");

const app = createApp();

/**
 * Dispatch an HTTP request directly through the Express app without opening a TCP port.
 */
function dispatchRequest({ method = "GET", url = "/", headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const reqSocket = new PassThrough();
    reqSocket.remoteAddress = "127.0.0.1";

    const req = new http.IncomingMessage(reqSocket);
    req.method = method;
    req.url = url;
    req.headers = Object.fromEntries(
      Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value]),
    );

    if (body !== undefined) {
      const buffer = Buffer.isBuffer(body) ? body : Buffer.from(body, "utf8");
      req.headers["content-length"] ??= String(buffer.length);
      req.push(buffer);
    }
    req.push(null);

    const resSocket = new PassThrough();
    const rawChunks = [];
    resSocket.on("data", (chunk) => rawChunks.push(chunk));

    const res = new http.ServerResponse(req);
    res.assignSocket(resSocket);

    res.on("finish", () => {
      const raw = Buffer.concat(rawChunks);
      const separatorIndex = raw.indexOf("\r\n\r\n");
      const bodyBuffer = separatorIndex === -1 ? raw : raw.subarray(separatorIndex + 4);
      const text = bodyBuffer.toString("utf8");
      let json = null;
      if (text && (res.getHeader("content-type") || "").toString().includes("application/json")) {
        json = JSON.parse(text);
      }
      res.detachSocket(resSocket);
      resSocket.destroy();
      resolve({
        status: res.statusCode,
        headers: res.getHeaders(),
        text,
        json,
      });
    });

    res.on("error", reject);
    app(req, res);
  });
}

describe("Sefar JavaScript Layered MVC API", () => {
  after(async () => {
    await pool.end();
  });

  it("returns 200 and X-Request-Id for liveness probe", async () => {
    const response = await dispatchRequest({ url: "/api/v1/health/live" });
    assert.equal(response.status, 200);
    assert.ok(response.headers["x-request-id"]);
    assert.deepEqual(response.json, { status: "ok" });
  });

  it("blocks disallowed origins and allows configured origins", async () => {
    const blocked = await dispatchRequest({
      url: "/api/v1/health/live",
      headers: { Origin: "https://evil.example" },
    });
    assert.equal(blocked.status, 403);
    assert.equal(blocked.json.error.code, "ORIGIN_NOT_ALLOWED");

    const preflight = await dispatchRequest({
      method: "OPTIONS",
      url: "/api/v1/health/live",
      headers: { Origin: "http://localhost:5173" },
    });
    assert.equal(preflight.status, 204);
    assert.equal(preflight.headers["access-control-allow-origin"], "http://localhost:5173");
  });

  it("returns 404 NOT_FOUND for unknown API routes", async () => {
    const response = await dispatchRequest({ url: "/api/v1/unknown-endpoint" });
    assert.equal(response.status, 404);
    assert.equal(response.json.error.code, "NOT_FOUND");
  });

  it("validates login, register, and unauthenticated /auth/me", async () => {
    const badLogin = await dispatchRequest({
      method: "POST",
      url: "/api/v1/auth/login",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: "ab", password: "" }),
    });
    assert.equal(badLogin.status, 400);
    assert.equal(badLogin.json.error.code, "VALIDATION_ERROR");
    assert.ok(Array.isArray(badLogin.json.error.details));

    const badRegister = await dispatchRequest({
      method: "POST",
      url: "/api/v1/auth/register",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "abebe_k",
        email: "abebe@example.com",
        password: "short",
      }),
    });
    assert.equal(badRegister.status, 400);
    assert.equal(badRegister.json.error.code, "VALIDATION_ERROR");

    const meResponse = await dispatchRequest({ url: "/api/v1/auth/me" });
    assert.equal(meResponse.status, 401);
    assert.equal(meResponse.json.error.code, "UNAUTHENTICATED");
  });

  it("validates catalog query filters and hotel UUID params", async () => {
    const invalidDates = await dispatchRequest({
      url: "/api/v1/hotels?checkIn=2026-12-20&checkOut=2026-12-18",
    });
    assert.equal(invalidDates.status, 400);
    assert.equal(invalidDates.json.error.code, "VALIDATION_ERROR");

    const invalidId = await dispatchRequest({
      url: "/api/v1/hotels/not-a-uuid",
    });
    assert.equal(invalidId.status, 400);
    assert.equal(invalidId.json.error.code, "VALIDATION_ERROR");
  });

  it("rejects unauthenticated requests to admin endpoints", async () => {
    const response = await dispatchRequest({ url: "/api/v1/admin/users" });
    assert.equal(response.status, 401);
    assert.equal(response.json.error.code, "UNAUTHENTICATED");
  });

  it("returns 400 INVALID_JSON on malformed JSON body", async () => {
    const response = await dispatchRequest({
      method: "POST",
      url: "/api/v1/auth/login",
      headers: { "Content-Type": "application/json" },
      body: "{bad-json",
    });
    assert.equal(response.status, 400);
    assert.equal(response.json.error.code, "INVALID_JSON");
  });

  it("validates admin payloads cleanly", () => {
    assert.throws(() => assertAdminResource("invalid"), { code: "NOT_FOUND" });
    assert.throws(() => validateUploadBody({ files: [] }), { code: "VALIDATION_ERROR" });
    assert.throws(() => validateCreateHotelBody({ name: "Test" }), { code: "VALIDATION_ERROR" });

    const hotel = validateCreateHotelBody({
      name: " Skylight Bole ",
      type: "hotel",
      city: "Addis Ababa",
      address: "Bole Road",
      cheapestPrice: 5500,
    });
    assert.equal(hotel.name, "Skylight Bole");
    assert.equal(hotel.category, "midrange");

    const room = validateCreateRoomBody({
      title: "Deluxe King",
      price: 4500,
      maxPeople: 2,
      roomNumbers: [{ number: 101 }, { number: 102 }],
    });
    assert.equal(room.quantity, 2);

    const user = validateCreateUserBody({
      username: "Abebe_01",
      email: "Abebe@Example.com",
      password: "securepassword",
      isAdmin: true,
    });
    assert.equal(user.username, "abebe_01");
    assert.equal(user.email, "abebe@example.com");
    assert.equal(user.role, "admin");
  });
});
