CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Create the dishes table
CREATE TABLE IF NOT EXISTS dishes (
  "dishId"      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "dishName"    TEXT NOT NULL,
  "imageUrl"    TEXT,
  "isPublished" BOOLEAN NOT NULL DEFAULT true
);

CREATE OR REPLACE FUNCTION notify_dish_updated()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM pg_notify(
    'dish_updated',
    row_to_json(NEW)::text
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS dishes_after_update ON dishes;

CREATE TRIGGER dishes_after_update
  AFTER UPDATE ON dishes
  FOR EACH ROW
  EXECUTE FUNCTION notify_dish_updated();
