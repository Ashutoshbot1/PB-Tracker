-- Up Migration
ALTER TABLE exercise_sets ADD COLUMN weight_kg NUMERIC(6,2) CHECK (weight_kg >= 0);

-- Down Migration
ALTER TABLE exercise_sets DROP COLUMN weight_kg;