import { pool, withTransaction } from "../config/database.js";

export async function findAllForAdmin() {
  const { rows } = await pool.query(`
    SELECT b.id AS "_id", b.reference, b.status, b.check_in AS "checkIn",
           (b.check_out - b.check_in)::int AS nights,
           b.total_amount::float AS "totalPrice",
           b.hotel_id AS "hotelId", h.name AS "hotelName", c.name AS "hotelCity",
           u.full_name AS username, b.created_at AS "createdAt"
    FROM bookings b
    JOIN hotels h ON h.id = b.hotel_id
    JOIN cities c ON c.id = h.city_id
    JOIN users u ON u.id = b.user_id
    ORDER BY b.created_at DESC
    LIMIT 500
  `);
  return rows;
}

export async function cancelByAdmin(id) {
  return withTransaction(async (db) => {
    const booking = await db.query(
      `SELECT id
       FROM bookings
       WHERE id = $1::uuid AND status IN ('pending', 'awaiting_payment', 'confirmed')
       FOR UPDATE`,
      [id],
    );
    if (!booking.rows[0]) {
      return null;
    }

    const holds = await db.query(
      `SELECT room_type_id, inventory_date, quantity
       FROM inventory_holds
       WHERE booking_id = $1::uuid AND released_at IS NULL
       FOR UPDATE`,
      [id],
    );

    for (const hold of holds.rows) {
      await db.query(
        `UPDATE room_inventory
         SET available_quantity = available_quantity + $3, updated_at = now()
         WHERE room_type_id = $1 AND inventory_date = $2`,
        [hold.room_type_id, hold.inventory_date, hold.quantity],
      );
    }

    await db.query(
      "UPDATE inventory_holds SET released_at = now() WHERE booking_id = $1::uuid AND released_at IS NULL",
      [id],
    );

    const { rows } = await db.query(
      `UPDATE bookings
       SET status = 'cancelled', updated_at = now()
       WHERE id = $1::uuid
       RETURNING id AS "_id", status`,
      [id],
    );

    return rows[0] ?? null;
  });
}
