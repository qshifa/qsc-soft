DO $$ BEGIN
  CREATE TYPE task_role AS ENUM ('Practitioner', 'Receptionist');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    text VARCHAR(255) NOT NULL,
    is_completed BOOLEAN DEFAULT FALSE,
    role task_role NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_tasks_is_completed ON tasks (is_completed);
CREATE INDEX IF NOT EXISTS idx_tasks_role ON tasks (role);
