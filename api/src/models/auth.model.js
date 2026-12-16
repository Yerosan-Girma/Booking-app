import { pool } from "../config/database.js";

export async function findUserForLogin(identifier) {
  const result = await pool.query(
    `SELECT id, full_name, username, email, password_hash, role, status, email_verified_at
     FROM users
     WHERE lower(email) = lower($1) OR lower(username) = lower($1)
     ORDER BY CASE WHEN lower(email) = lower($1) THEN 0 ELSE 1 END
     LIMIT 1`,
    [identifier],
  );
  return result.rows[0] ?? null;
}

export async function createCustomer({ fullName, username, email, phone, city, country, passwordHash }) {
  const result = await pool.query(
    `INSERT INTO users (full_name, username, email, phone, city, country, password_hash, role, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 'customer', 'active')
     RETURNING id, full_name, username, email, password_hash, role, status, email_verified_at`,
    [fullName, username, email, phone, city, country, passwordHash],
  );
  return result.rows[0];
}

export async function createSession({ id, userId, tokenHash, expiresAt }) {
  await pool.query(
    `INSERT INTO user_sessions (id, user_id, token_hash, expires_at)
     VALUES ($1, $2, $3, $4)`,
    [id, userId, tokenHash, expiresAt],
  );
}

export async function findActiveSession(sessionId, tokenHash) {
  const result = await pool.query(
    `SELECT u.id, u.full_name, u.username, u.email, u.password_hash, u.role, u.status,
            u.email_verified_at, s.id AS session_id
     FROM user_sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.id = $1
       AND s.token_hash = $2
       AND s.revoked_at IS NULL
       AND s.expires_at > now()
       AND u.status = 'active'
     LIMIT 1`,
    [sessionId, tokenHash],
  );
  return result.rows[0] ?? null;
}

export async function revokeSession(sessionId, tokenHash) {
  await pool.query(
    `UPDATE user_sessions
     SET revoked_at = now()
     WHERE id = $1 AND token_hash = $2 AND revoked_at IS NULL`,
    [sessionId, tokenHash],
  );
}
