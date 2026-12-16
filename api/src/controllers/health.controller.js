import { checkDatabase } from "../config/database.js";

export function liveness(_request, response) {
  response.status(200).json({ status: "ok" });
}

export async function readiness(_request, response) {
  try {
    const databaseReady = await checkDatabase();
    response.status(databaseReady ? 200 : 503).json({
      status: databaseReady ? "ready" : "unavailable",
      dependencies: { postgres: databaseReady ? "ready" : "unavailable" },
    });
  } catch {
    response.status(503).json({
      status: "unavailable",
      dependencies: { postgres: "unavailable" },
    });
  }
}
