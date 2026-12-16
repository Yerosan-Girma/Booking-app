import { pool, withTransaction } from "../config/database.js";

const ADMIN_HOTEL_SELECT = `
  SELECT h.id AS "_id", h.name, h.category AS type, c.name AS city, h.address,
         h.description AS title, h.description,
         COALESCE(MIN(rt.base_price), 0)::float AS "cheapestPrice",
         h.is_published AS featured,
         COALESCE(
           json_agg(DISTINCT jsonb_build_object('id', hi.id, 'url', hi.image_url))
           FILTER (WHERE hi.id IS NOT NULL),
           '[]'
         ) AS photos,
         h.verification_status AS status,
         h.phone, h.email, h.latitude, h.longitude, h.slug
  FROM hotels h
  JOIN cities c ON c.id = h.city_id
  LEFT JOIN room_types rt ON rt.hotel_id = h.id
  LEFT JOIN hotel_images hi ON hi.hotel_id = h.id
`;

export async function findAllForAdmin() {
  const { rows } = await pool.query(
    `${ADMIN_HOTEL_SELECT} GROUP BY h.id, c.id ORDER BY h.created_at DESC LIMIT 500`,
  );
  return rows;
}

export async function findByIdForAdmin(id) {
  const { rows } = await pool.query(
    `${ADMIN_HOTEL_SELECT} WHERE h.id = $1::uuid GROUP BY h.id, c.id`,
    [id],
  );
  return rows[0] ?? null;
}

export async function createWithStarterRoom({
  ownerId,
  city,
  name,
  slug,
  category,
  description,
  address,
  phone,
  email,
  featured,
  cheapestPrice,
  photos,
  requestId,
}) {
  return withTransaction(async (db) => {
    const existingCity = await db.query(
      "SELECT id FROM cities WHERE lower(name) = lower($1) ORDER BY is_active DESC LIMIT 1",
      [city],
    );
    const cityId =
      existingCity.rows[0]?.id ??
      (
        await db.query(
          "INSERT INTO cities (name, region, country_code) VALUES ($1, 'Other', 'ET') RETURNING id",
          [city],
        )
      ).rows[0]?.id;

    if (!cityId) {
      throw new Error("Unable to resolve city.");
    }

    const inserted = await db.query(
      `INSERT INTO hotels (
         owner_id, city_id, name, slug, category, description, address, phone, email,
         verification_status, is_published
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'approved', $10)
       RETURNING id`,
      [ownerId, cityId, name, slug, category, description, address, phone, email, featured],
    );
    const hotelId = inserted.rows[0].id;

    if (cheapestPrice > 0) {
      await db.query(
        `INSERT INTO room_types (hotel_id, name, description, capacity, base_price, total_quantity)
         VALUES ($1, 'Standard Room', 'Standard room category', 2, $2, 1)`,
        [hotelId, cheapestPrice],
      );
    }

    for (const [index, photo] of photos.slice(0, 12).entries()) {
      const url = typeof photo === "string" ? photo : photo?.url;
      if (typeof url === "string" && url.length < 2048) {
        await db.query(
          "INSERT INTO hotel_images (hotel_id, image_url, display_order) VALUES ($1, $2, $3)",
          [hotelId, url, index],
        );
      }
    }

    await db.query(
      `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, request_id)
       VALUES ($1, 'hotel.created', 'hotel', $2, $3)`,
      [ownerId, hotelId, requestId],
    );

    return { _id: hotelId, id: hotelId, name };
  });
}

export async function updateByAdmin(id, { name, address, description, featured }) {
  await pool.query(
    `UPDATE hotels
     SET name = COALESCE($2, name),
         address = COALESCE($3, address),
         description = COALESCE($4, description),
         is_published = COALESCE($5, is_published),
         updated_at = now()
     WHERE id = $1::uuid`,
    [id, name ?? null, address ?? null, description ?? null, featured == null ? null : Boolean(featured)],
  );
}

export async function deleteById(id) {
  const result = await pool.query("DELETE FROM hotels WHERE id = $1::uuid", [id]);
  return result.rowCount ?? 0;
}
