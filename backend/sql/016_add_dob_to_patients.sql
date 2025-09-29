ALTER TABLE patients
ADD COLUMN date_of_birth DATE NOT NULL DEFAULT '1900-01-01'; -- Add a default value for existing rows
