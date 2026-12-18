-- Up Migration
-- New workouts are shared by default. Existing workouts keep their setting.
ALTER TABLE workouts ALTER COLUMN is_public SET DEFAULT true;

-- Down Migration
ALTER TABLE workouts ALTER COLUMN is_public SET DEFAULT false;
