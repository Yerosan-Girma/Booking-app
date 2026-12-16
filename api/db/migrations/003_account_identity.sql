BEGIN;

ALTER TABLE users ADD COLUMN IF NOT EXISTS username TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT 'Ethiopia';

WITH source_names AS (
  SELECT id,
  COALESCE(NULLIF(trim(both '_' from regexp_replace(lower(full_name), '[^a-z0-9]+', '_', 'g')), ''), 'traveler') AS raw_name
  FROM users WHERE username IS NULL
), numbered AS (
  SELECT id, CASE WHEN length(raw_name) < 3 THEN raw_name || '_user' ELSE raw_name END AS base_name,
    row_number() OVER (PARTITION BY CASE WHEN length(raw_name) < 3 THEN raw_name || '_user' ELSE raw_name END ORDER BY id) AS duplicate_number
  FROM source_names
)
UPDATE users u SET username = CASE
  WHEN n.duplicate_number = 1 THEN left(n.base_name, 30)
  ELSE left(n.base_name, 24) || '_' || n.duplicate_number::text
END
FROM numbered n WHERE u.id = n.id;

ALTER TABLE users ALTER COLUMN username SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS users_username_lower_unique ON users (lower(username));
ALTER TABLE users ADD CONSTRAINT users_username_format CHECK (username ~ '^[a-zA-Z0-9_]{3,30}$');

COMMIT;
