import bcrypt from "bcryptjs";
import { pool } from "../src/config/database.js";

const email = process.env.SYSTEM_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.SYSTEM_ADMIN_PASSWORD;

if (!email || !password) {
  throw new Error("Set SYSTEM_ADMIN_EMAIL and SYSTEM_ADMIN_PASSWORD for this command.");
}
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  throw new Error("SYSTEM_ADMIN_EMAIL must be a valid email address.");
}

const passwordHash = await bcrypt.hash(password, 12);

try {
  const result = await pool.query(
    `
      INSERT INTO users (full_name, username, email, password_hash, role, status, email_verified_at)
      VALUES ($1, 'yerosang', $2, $3, 'admin', 'active', now())
      ON CONFLICT (email) DO UPDATE SET
        password_hash = EXCLUDED.password_hash,
        role = 'admin',
        status = 'active',
        email_verified_at = COALESCE(users.email_verified_at, now()),
        updated_at = now()
      RETURNING id, email, role, status
    `,
    ["Yerosang", email, passwordHash],
  );

  console.info(`Administrator account is ready: ${result.rows[0].email}`);
} finally {
  await pool.end();
}
