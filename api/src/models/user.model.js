import { pool } from "../config/database.js";

const ADMIN_USER_SELECT = `
  SELECT id AS "_id", username, email, phone, role,
         (role = 'admin') AS "isAdmin", city, country
  FROM users
`;

export async function findAllForAdmin() {
  const { rows } = await pool.query(`${ADMIN_USER_SELECT} ORDER BY created_at DESC LIMIT 500`);
  return rows;
}

export async function findByIdForAdmin(id) {
  const { rows } = await pool.query(`${ADMIN_USER_SELECT} WHERE id = $1::uuid`, [id]);
  return rows[0] ?? null;
}

export async function createByAdmin({ fullName, username, email, phone, passwordHash, role }) {
  const { rows } = await pool.query(
    `INSERT INTO users (full_name, username, email, phone, password_hash, role, email_verified_at)
     VALUES ($1, $2, $3, $4, $5, $6, now())
     RETURNING id`,
    [fullName, username, email, phone, passwordHash, role],
  );
  return rows[0];
}

export async function updateByAdmin(id, { username, email, phone, isAdmin, passwordHash }) {
  await pool.query(
    `UPDATE users
     SET full_name = COALESCE($2, full_name),
         username = COALESCE(lower($2), username),
         email = COALESCE(lower($3), email),
         phone = COALESCE($4, phone),
         role = CASE WHEN $5::boolean IS NULL THEN role WHEN $5 THEN 'admin' ELSE 'customer' END,
         password_hash = COALESCE($6, password_hash),
         updated_at = now()
     WHERE id = $1::uuid`,
    [id, username ?? null, email ?? null, phone ?? null, isAdmin == null ? null : Boolean(isAdmin), passwordHash],
  );
}

export async function deleteById(id) {
  const result = await pool.query("DELETE FROM users WHERE id = $1::uuid", [id]);
  return result.rowCount ?? 0;
}
