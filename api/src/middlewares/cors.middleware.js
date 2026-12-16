import { randomUUID } from "node:crypto";
import { env } from "../config/env.js";

const allowedOrigins = new Set(env.clientOrigins);

export function requestContextAndCors(request, response, next) {
  const requestId = randomUUID();
  response.locals.requestId = requestId;
  response.setHeader("X-Request-Id", requestId);

  const origin = request.get("origin");
  if (origin) {
    if (!allowedOrigins.has(origin)) {
      response.status(403).json({
        error: {
          code: "ORIGIN_NOT_ALLOWED",
          message: "This origin is not allowed.",
          requestId,
        },
      });
      return;
    }

    response.setHeader("Access-Control-Allow-Origin", origin);
    response.setHeader("Access-Control-Allow-Credentials", "true");
    response.setHeader("Vary", "Origin");
    response.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,PUT,DELETE,OPTIONS");
    response.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization,X-Request-Id,Idempotency-Key");
  }

  if (request.method === "OPTIONS") {
    response.sendStatus(204);
    return;
  }

  next();
}
