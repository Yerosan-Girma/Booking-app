import { createApp } from "./app.js";
import { pool } from "./config/database.js";
import { env } from "./config/env.js";

const app = createApp();

const server = app.listen(env.port, () => {
  console.info(`Sefar API v1 listening on port ${env.port}.`);
});

async function shutdown(signal) {
  console.info(`Received ${signal}; closing Sefar API v1.`);
  server.close(async (error) => {
    try {
      await pool.end();
    } finally {
      process.exitCode = error ? 1 : 0;
    }
  });
}

process.once("SIGTERM", () => void shutdown("SIGTERM"));
process.once("SIGINT", () => void shutdown("SIGINT"));
