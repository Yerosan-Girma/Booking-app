import { pool } from "../config/database.js";

export async function getStats() {
  const { rows } = await pool.query(`
    SELECT
      (SELECT count(*)::int FROM bookings) AS "bookingCount",
      (SELECT count(*)::int FROM bookings WHERE status = 'confirmed') AS "confirmedCount",
      (SELECT count(*)::int FROM users) AS "userCount",
      (SELECT count(*)::int FROM hotels) AS "hotelCount",
      (SELECT count(*)::int FROM room_types) AS "roomCount",
      (SELECT COALESCE(sum(total_amount), 0)::float FROM bookings WHERE status = 'confirmed') AS "totalRevenue",
      (SELECT COALESCE(sum(total_amount), 0)::float FROM bookings WHERE status = 'confirmed' AND created_at >= current_date) AS "todayRevenue",
      COALESCE((
        SELECT json_agg(json_build_object('name', to_char(month_start, 'Mon'), 'Total', amount) ORDER BY month_start)
        FROM (
          SELECT date_trunc('month', now()) - (g.n || ' months')::interval AS month_start,
                 COALESCE(sum(b.total_amount) FILTER (WHERE b.status = 'confirmed'), 0)::float AS amount
          FROM generate_series(5, 0, -1) g(n)
          LEFT JOIN bookings b ON date_trunc('month', b.created_at) = date_trunc('month', now()) - (g.n || ' months')::interval
          GROUP BY g.n
        ) m
      ), '[]') AS "monthlyRevenue"
  `);

  return rows[0];
}
