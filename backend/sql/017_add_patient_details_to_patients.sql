DO $$ BEGIN
  CREATE TYPE patient_detail_status AS ENUM ('Active', 'Inactive');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE patients
ADD COLUMN nid VARCHAR(255),
ADD COLUMN registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN status patient_detail_status DEFAULT 'Active',
ADD COLUMN blood_group VARCHAR(10);
