CREATE TABLE IF NOT EXISTS practitioners (
    id VARCHAR(20) PRIMARY KEY, -- e.g., custom format PR001
    user_id INT UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    specialty VARCHAR(255),
    profile_picture_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_practitioners_name ON practitioners (name);
CREATE INDEX IF NOT EXISTS idx_practitioners_specialty ON practitioners (specialty);
