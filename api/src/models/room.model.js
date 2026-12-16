import { pool } from "../config/database.js";

const ADMIN_ROOM_SELECT = `
  SELECT rt.id AS "_id", rt.name AS title, rt.description AS "desc",
         rt.base_price::float AS price, rt.capacity AS "maxPeople",
         h.id AS "hotelId", h.name AS "hotelName",
         COALESCE(json_agg(jsonb_build_object('number', n)) FILTER (WHERE n IS NOT NULL), '[]') AS "roomNumbers"
  FROM room_types rt
  JOIN hotels h ON h.id = rt.hotel_id
  LEFT JOIN LATERAL generate_series(1, rt.total_quantity) n ON true
`;

export async function findAllForAdmin() {
  const { rows } = await pool.query(
    `${ADMIN_ROOM_SELECT} GROUP BY rt.id, h.id ORDER BY rt.created_at DESC LIMIT 500`,
  );
  return rows;
}

export async function findByIdForAdmin(id) {
  const { rows } = await pool.query(
    `${ADMIN_ROOM_SELECT} WHERE rt.id = $1::uuid GROUP BY rt.id, h.id`,
    [id],
  );
  return rows[0] ?? null;
}

export async function createByAdmin(hotelId, { title, desc, price, maxPeople, quantity }) {
  const { rows } = await pool.query(
    `INSERT INTO room_types (hotel_id, name, description, capacity, base_price, total_quantity)
     VALUES ($1::uuid, $2, $3, $4, $5, $6)
     RETURNING id`,
    [hotelId, title, desc, maxPeople, price, quantity],
  );
  return rows[0];
}

export async function updateByAdmin(id, { title, desc, price, maxPeople }) {
  await pool.query(
    `UPDATE room_types
     SET name = COALESCE($2, name),
         description = COALESCE($3, description),
         base_price = COALESCE($4, base_price),
         capacity = COALESCE($5, capacity),
         updated_at = now()
     WHERE id = $1::uuid`,
    [
      id,
      title ?? null,
      desc ?? null,
      price == null ? null : Number(price),
      maxPeople == null ? null : Number(maxPeople),
    ],
  );
}

export async function deleteById(id) {
  const result = await pool.query("DELETE FROM room_types WHERE id = $1::uuid", [id]);
  return result.rowCount ?? 0;
}
