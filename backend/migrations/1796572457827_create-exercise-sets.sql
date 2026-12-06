-- Up Migration

CREATE TABLE exercise_sets (
    id SERIAL PRIMARY KEY,
    exercise_id INT NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
    position INT NOT NULL CHECK (position >= 1),
    reps INT NOT NULL CHECK (reps >= 1),
    effort TEXT NOT NULL CHECK (effort IN ('easy', 'medium', 'hard', 'very_hard')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Down Migration

DROP TABLE exercise_sets;
