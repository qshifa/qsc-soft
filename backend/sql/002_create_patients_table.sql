DO $$ BEGIN
  CREATE TYPE patient_gender AS ENUM ('Male', 'Female', 'Other');
  CREATE TYPE patient_country AS ENUM ('Bangladesh', 'Abroad');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS patients (
    id VARCHAR(20) PRIMARY KEY, -- e.g., custom format P00123
    name VARCHAR(255) NOT NULL,
    age INT,
    gender patient_gender,
    mobile VARCHAR(20),
    email VARCHAR(255),
    address TEXT,
    emergency_contact VARCHAR(255),
    country patient_country NOT NULL,
    has_previous_ruqyah BOOLEAN,
    previous_experience TEXT,
    profile_picture_url VARCHAR(255),
    passport_number VARCHAR(255), -- Added for abroad patients
    user_id INT UNIQUE, -- Link to users table, can be NULL if patient is not a registered user
    missed_appointment_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_patients_name ON patients (name);
CREATE INDEX IF NOT EXISTS idx_patients_mobile ON patients (mobile);
CREATE INDEX IF NOT EXISTS idx_patients_email ON patients (email);
