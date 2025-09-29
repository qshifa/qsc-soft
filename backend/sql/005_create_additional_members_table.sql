DO $$ BEGIN
  CREATE TYPE member_status AS ENUM ('Pending', 'Approved', 'Rejected');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS AdditionalMembers (
    id SERIAL PRIMARY KEY,
    appointment_id VARCHAR(36) NOT NULL,
    name VARCHAR(255) NOT NULL,
    age INT,
    relation VARCHAR(255),
    status member_status DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_additional_members_name ON AdditionalMembers (name);
CREATE INDEX IF NOT EXISTS idx_additional_members_status ON AdditionalMembers (status);
