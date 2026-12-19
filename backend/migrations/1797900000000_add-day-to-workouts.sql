-- Up Migration
ALTER TABLE workouts ADD COLUMN IF NOT EXISTS day TEXT CHECK (
    day IN ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')
);

-- Down Migration
ALTER TABLE workouts DROP COLUMN day;
