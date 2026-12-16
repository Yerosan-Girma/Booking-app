import { pool } from "../config/database.js";

const SORT_SQL = {
  recommended: "COALESCE(rating_data.average_rating, 0) DESC, pricing.price_per_night ASC, h.name ASC",
  price_asc: "pricing.price_per_night ASC, h.name ASC",
  price_desc: "pricing.price_per_night DESC, h.name ASC",
  rating: "COALESCE(rating_data.average_rating, 0) DESC, rating_data.review_count DESC, h.name ASC",
};

export async function findCities() {
  const result = await pool.query(`
    SELECT
      c.id, c.name, c.region, c.country_code AS "countryCode",
      count(h.id)::integer AS "propertyCount"
    FROM cities c
    LEFT JOIN hotels h ON h.city_id = c.id
      AND h.verification_status = 'approved' AND h.is_published = true
    WHERE c.is_active = true
    GROUP BY c.id
    ORDER BY c.name ASC
  `);
  return result.rows;
}

export async function searchHotels(query) {
  const amenityNames = (query.amenities || "")
    .split(",")
    .map((name) => name.trim().toLocaleLowerCase("en"))
    .filter(Boolean);

  const values = [
    query.city?.toLocaleLowerCase("en") || null,
    query.category || null,
    query.guests,
    query.rooms,
    query.checkIn || null,
    query.checkOut || null,
    query.minPrice ?? null,
    query.maxPrice ?? null,
    amenityNames,
    query.limit,
    (query.page - 1) * query.limit,
  ];

  const result = await pool.query(
    `
    SELECT
      h.id,
      h.name,
      h.slug,
      h.category,
      h.description,
      h.address,
      h.latitude,
      h.longitude,
      c.name AS city,
      c.region,
      pricing.price_per_night AS "pricePerNight",
      COALESCE(rating_data.average_rating, 0) AS rating,
      COALESCE(rating_data.review_count, 0)::integer AS "reviewCount",
      COALESCE(image_data.images, '[]'::jsonb) AS images,
      COALESCE(amenity_data.amenities, '[]'::jsonb) AS amenities,
      count(*) OVER()::integer AS "totalCount"
    FROM hotels h
    JOIN cities c ON c.id = h.city_id AND c.is_active = true
    JOIN LATERAL (
      SELECT min(
        CASE WHEN $5::date IS NULL THEN rt.base_price ELSE nightly.average_price END
      ) AS price_per_night
      FROM room_types rt
      LEFT JOIN LATERAL (
        SELECT
          avg(ri.price) AS average_price,
          count(ri.inventory_date)::integer AS inventory_nights,
          bool_and(ri.available_quantity >= $4::integer) AS has_requested_quantity
        FROM generate_series($5::date, $6::date - 1, interval '1 day') AS requested_night(stay_date)
        LEFT JOIN room_inventory ri
          ON ri.room_type_id = rt.id
          AND ri.inventory_date = requested_night.stay_date::date
      ) nightly ON true
      WHERE rt.hotel_id = h.id
        AND rt.is_active = true
        AND rt.capacity >= $3::integer
        AND ($5::date IS NULL OR (
          nightly.inventory_nights = ($6::date - $5::date)
          AND nightly.has_requested_quantity = true
        ))
    ) pricing ON pricing.price_per_night IS NOT NULL
    LEFT JOIN LATERAL (
      SELECT avg(r.rating)::numeric(3,2) AS average_rating, count(*)::integer AS review_count
      FROM reviews r
      WHERE r.hotel_id = h.id AND r.status = 'published'
    ) rating_data ON true
    LEFT JOIN LATERAL (
      SELECT jsonb_agg(jsonb_build_object('url', hi.image_url, 'alt', hi.alt_text) ORDER BY hi.display_order, hi.created_at) AS images
      FROM hotel_images hi
      WHERE hi.hotel_id = h.id
    ) image_data ON true
    LEFT JOIN LATERAL (
      SELECT jsonb_agg(jsonb_build_object('id', a.id, 'name', a.name, 'category', a.category) ORDER BY a.name) AS amenities
      FROM hotel_amenities ha
      JOIN amenities a ON a.id = ha.amenity_id
      WHERE ha.hotel_id = h.id
    ) amenity_data ON true
    WHERE h.verification_status = 'approved'
      AND h.is_published = true
      AND ($1::text IS NULL OR lower(c.name) = $1::text OR lower(c.region) = $1::text)
      AND ($2::text IS NULL OR h.category = $2::text)
      AND ($7::numeric IS NULL OR pricing.price_per_night >= $7::numeric)
      AND ($8::numeric IS NULL OR pricing.price_per_night <= $8::numeric)
      AND (cardinality($9::text[]) = 0 OR (
        SELECT count(DISTINCT lower(a_filter.name))
        FROM hotel_amenities ha_filter
        JOIN amenities a_filter ON a_filter.id = ha_filter.amenity_id
        WHERE ha_filter.hotel_id = h.id AND lower(a_filter.name) = ANY($9::text[])
      ) = cardinality($9::text[]))
    ORDER BY ${SORT_SQL[query.sort]}
    LIMIT $10::integer OFFSET $11::integer
  `,
    values,
  );

  const total = result.rows[0]?.totalCount ?? 0;
  return {
    items: result.rows.map(({ totalCount: _totalCount, ...hotel }) => hotel),
    page: query.page,
    limit: query.limit,
    total,
    pages: Math.ceil(total / query.limit),
  };
}

export async function findPublicHotelById(id) {
  const result = await pool.query(
    `
    SELECT
      h.id, h.name, h.slug, h.category, h.description, h.address,
      h.latitude, h.longitude, h.phone, h.email, h.booking_mode AS "bookingMode",
      c.id AS "cityId", c.name AS city, c.region,
      pricing.price_per_night AS "pricePerNight",
      COALESCE(image_data.images, '[]'::jsonb) AS images,
      COALESCE(amenity_data.amenities, '[]'::jsonb) AS amenities,
      COALESCE(rating_data.average_rating, 0) AS rating,
      COALESCE(rating_data.review_count, 0)::integer AS "reviewCount"
    FROM hotels h
    JOIN cities c ON c.id = h.city_id AND c.is_active = true
    LEFT JOIN LATERAL (
      SELECT min(rt.base_price) AS price_per_night
      FROM room_types rt
      WHERE rt.hotel_id = h.id AND rt.is_active = true
    ) pricing ON true
    LEFT JOIN LATERAL (
      SELECT jsonb_agg(jsonb_build_object('url', hi.image_url, 'alt', hi.alt_text) ORDER BY hi.display_order, hi.created_at) AS images
      FROM hotel_images hi WHERE hi.hotel_id = h.id
    ) image_data ON true
    LEFT JOIN LATERAL (
      SELECT jsonb_agg(jsonb_build_object('id', a.id, 'name', a.name, 'category', a.category) ORDER BY a.name) AS amenities
      FROM hotel_amenities ha JOIN amenities a ON a.id = ha.amenity_id WHERE ha.hotel_id = h.id
    ) amenity_data ON true
    LEFT JOIN LATERAL (
      SELECT avg(r.rating)::numeric(3,2) AS average_rating, count(*)::integer AS review_count
      FROM reviews r WHERE r.hotel_id = h.id AND r.status = 'published'
    ) rating_data ON true
    WHERE h.id = $1::uuid AND h.verification_status = 'approved' AND h.is_published = true
  `,
    [id],
  );
  return result.rows[0] ?? null;
}
