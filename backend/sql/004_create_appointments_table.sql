DO $$ BEGIN
  CREATE TYPE appointment_status AS ENUM ('Pending', 'Confirmed', 'Verified', 'Checked-in', 'In Progress', 'Completed', 'Cancelled');
  CREATE TYPE payment_status AS ENUM ('Pending', 'Paid', 'Partial');
  CREATE TYPE treatment_status AS ENUM ('Not Required', 'Pending Decision', 'Incomplete', 'Completed');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS appointments (
    id VARCHAR(36) PRIMARY KEY, -- Using UUIDs for robust ID generation
    patient_id VARCHAR(20) NOT NULL,
    practitioner_id VARCHAR(20),
    date DATE NOT NULL,
    time VARCHAR(10) NOT NULL, -- Store as string, e.g., "10:00 AM"
    status appointment_status NOT NULL DEFAULT 'Pending',
    notes TEXT,
    qr_code_data VARCHAR(255) UNIQUE,
    serial_number INT,
    payment_status payment_status NOT NULL DEFAULT 'Pending',
    consultation_fee DECIMAL(10, 2) NOT NULL,
    treatment_fee DECIMAL(10, 2),
    amount_paid DECIMAL(10, 2) DEFAULT 0,
    treatment_status treatment_status DEFAULT 'Not Required',
    practitioner_instructions JSON, -- Store as JSON
    chief_complaints TEXT,
    selected_chief_complaints JSON, -- Store as JSON
    diagnosis TEXT,
    cancellation_reason VARCHAR(255),
    reason_for_rebooking VARCHAR(255),
    is_abroad_patient BOOLEAN DEFAULT FALSE,
    representative_name VARCHAR(255),
    representative_relation VARCHAR(255),
    representative_mobile VARCHAR(20),
    call_count INT DEFAULT 0,
    missed_turn BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (practitioner_id) REFERENCES practitioners(id) ON DELETE SET NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_appointments_date_status ON appointments (date, status);
CREATE INDEX IF NOT EXISTS idx_appointments_serial_number ON appointments (serial_number);
CREATE INDEX IF NOT EXISTS idx_appointments_payment_status ON appointments (payment_status);
CREATE INDEX IF NOT EXISTS idx_appointments_treatment_status ON appointments (treatment_status);
