BEGIN;

INSERT INTO cities (name, region, country_code, is_active)
VALUES ('Addis Ababa', 'Addis Ababa City Administration', 'ET', true)
ON CONFLICT (name, region)
DO UPDATE SET country_code = EXCLUDED.country_code, is_active = true;

COMMIT;
