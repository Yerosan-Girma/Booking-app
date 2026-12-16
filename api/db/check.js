import { checkDatabase, pool } from "../src/config/database.js";

try {
  const healthy = await checkDatabase();
  if (!healthy) {
    throw new Error("Database health query returned an unexpected result.");
  }
  console.info("PostgreSQL connection is healthy.");
} catch (error) {
  console.error("PostgreSQL connection failed:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
