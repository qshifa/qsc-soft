DO $$ BEGIN
  CREATE TYPE invoice_payment_status AS ENUM ('Paid', 'Unpaid');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS invoices (
  id SERIAL PRIMARY KEY,
  appointment_id VARCHAR(36) NOT NULL,
  patient_id VARCHAR(20) NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  payment_status invoice_payment_status NOT NULL DEFAULT 'Unpaid',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (appointment_id) REFERENCES appointments(id),
  FOREIGN KEY (patient_id) REFERENCES patients(id)
);
