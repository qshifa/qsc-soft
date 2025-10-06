import { Request, Response } from 'express';
import pool from '../db';
import { QueryResult, PoolClient } from 'pg'; // Import QueryResult and PoolClient from pg

// Helper to generate patient ID (P00123)
async function generatePatientId(): Promise<string> {
  let client: PoolClient | null = null;
  try {
    client = await pool.connect(); // Get a client from the pool
    await client.query('BEGIN'); // Start transaction

    const rowsResult: QueryResult = await client.query(
      'SELECT id FROM Patients ORDER BY id DESC LIMIT 1 FOR UPDATE'
    );
    let nextIdNum = 1;
    if (rowsResult.rows.length > 0) {
      const lastId = rowsResult.rows[0].id;
      const numStr = lastId.replace('P', '');
      const num = parseInt(numStr, 10);
      
      if (isNaN(num) || num < 0) {
        throw new Error(`Invalid patient ID format in database: ${lastId}`);
      }
      
      nextIdNum = num + 1;
    }
    const nextId = `P${String(nextIdNum).padStart(5, '0')}`;
    await client.query('COMMIT'); // Commit transaction
    return nextId;
  } catch (error) {
    if (client) {
      await client.query('ROLLBACK'); // Rollback transaction on error
    }
    throw error;
  } finally {
    if (client) {
      client.release(); // Release the client back to the pool
    }
  }
}

// Create a new patient
export const createPatient = async (req: Request, res: Response) => {
  const {
    name,
    age, // Assuming age can be derived from DOB or directly provided
    gender,
    mobile,
    email,
    address,
    emergency_contact,
    country,
    has_previous_ruqyah,
    previous_experience,
    profile_picture_url,
    passport_number,
    dob: date_of_birth,
    nid,
    registration_date,
    status,
    blood_group,
  } = req.body;

  const userIdFromToken = req.user?.id;

  if (!name || !country || !mobile || !date_of_birth || !gender || !nid || !registration_date || !status || !blood_group) {
    return res
      .status(400)
      .json({ message: 'Patient name, country, mobile, DOB, gender, NID, registration date, status, and blood group are required' });
  }

  try {
    if (userIdFromToken) {
        const existingPatientResult: QueryResult = await pool.query(
            'SELECT id, name, age, gender, mobile, email, address, emergency_contact, country, has_previous_ruqyah, previous_experience, profile_picture_url, passport_number, user_id, missed_appointment_count, created_at, updated_at, date_of_birth, nid, registration_date, status, blood_group FROM Patients WHERE user_id = $1',
            [userIdFromToken]
        );
        if (existingPatientResult.rows.length > 0) {
            return res.status(200).json({ message: 'Patient profile already exists.', patient: existingPatientResult.rows[0] });
        }
    }

    const patientId = await generatePatientId();
    const insertResult: QueryResult = await pool.query(
      `INSERT INTO Patients (id, name, age, gender, mobile, email, address, emergency_contact, country, has_previous_ruqyah, previous_experience, profile_picture_url, passport_number, user_id, date_of_birth, nid, registration_date, status, blood_group)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19) RETURNING id`, // RETURNING id for PostgreSQL
      [
        patientId,
        name,
        age,
        gender,
        mobile,
        email,
        address,
        emergency_contact,
        country,
        has_previous_ruqyah,
        previous_experience,
        profile_picture_url,
        passport_number,
        userIdFromToken || null,
        date_of_birth,
        nid,
        registration_date,
        status,
        blood_group,
      ]
    );

    const newPatientResult: QueryResult = await pool.query(
      'SELECT id, name, age, gender, mobile, email, address, emergency_contact, country, has_previous_ruqyah, previous_experience, profile_picture_url, passport_number, user_id, missed_appointment_count, created_at, updated_at, date_of_birth, nid, registration_date, status, blood_group FROM Patients WHERE id = $1',
      [patientId]
    );

    res
      .status(201)
      .json({ message: 'Patient registered successfully', patient: newPatientResult.rows[0] });
  } catch (error) {
    console.error('Error creating patient:', error);
    res
      .status(500)
      .json({ message: 'Server error during patient registration' });
  }
};

export const getPatientProfileByUserId = async (req: Request, res: Response) => {
  const userIdFromToken = req.user?.id;

  if (!userIdFromToken) {
    return res.status(401).json({ message: 'Unauthorized: User ID not found in token.' });
  }

  try {
    const rowsResult: QueryResult = await pool.query(
      'SELECT id, name, age, gender, mobile, email, address, emergency_contact, country, has_previous_ruqyah, previous_experience, profile_picture_url, passport_number, user_id, missed_appointment_count, created_at, updated_at, date_of_birth, nid, registration_date, status, blood_group FROM Patients WHERE user_id = $1',
      [userIdFromToken]
    );

    if (rowsResult.rows.length === 0) {
      return res.status(404).json({ message: 'Patient profile not found for this user.' });
    }

    res.status(200).json(rowsResult.rows[0]);
  } catch (error) {
    console.error('Error fetching patient profile by user ID:', error);
    res.status(500).json({ message: 'Server error fetching patient profile.' });
  }
};

export const getAllPatients = async (req: Request, res: Response) => {
  const { name, id, mobile, country, verification_status } = req.query;
  let query = 'SELECT id, name, age, gender, mobile, email, address, emergency_contact, country, has_previous_ruqyah, previous_experience, profile_picture_url, passport_number, user_id, missed_appointment_count, created_at, updated_at, date_of_birth, nid, registration_date, status, blood_group FROM Patients WHERE 1=1';
  const params: (string | boolean)[] = [];
  let paramCount = 1;

  if (name) {
    query += ` AND name ILIKE $${paramCount++}`;
    params.push(`%${name}%`);
  }
  if (id) {
    query += ` AND id = $${paramCount++}`;
    params.push(id as string);
  }
  if (mobile) {
    query += ` AND mobile ILIKE $${paramCount++}`;
    params.push(`%${mobile}%`);
  }
  if (country) {
    query += ` AND country = $${paramCount++}`;
    params.push(country as string);
  }

  try {
    const rowsResult: QueryResult = await pool.query(query, params);
    res.status(200).json(rowsResult.rows);
  } catch (error) {
    console.error('Error fetching patients:', error);
    res.status(500).json({ message: 'Server error fetching patients' });
  }
};

export const getPatientById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const rowsResult: QueryResult = await pool.query(
      'SELECT id, name, age, gender, mobile, email, address, emergency_contact, country, has_previous_ruqyah, previous_experience, profile_picture_url, passport_number, user_id, missed_appointment_count, created_at, updated_at, date_of_birth, nid, registration_date, status, blood_group FROM Patients WHERE id = $1',
      [id]
    );
    if (rowsResult.rows.length === 0) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    res.status(200).json(rowsResult.rows[0]);
  } catch (error) {
    console.error('Error fetching patient by ID:', error);
    res.status(500).json({ message: 'Server error fetching patient' });
  }
};

export const updatePatient = async (req: Request, res: Response) => {
  const { id } = req.params;
  const {
    name,
    age,
    gender,
    mobile,
    email,
    address,
    emergency_contact,
    country,
    has_previous_ruqyah,
    previous_experience,
    profile_picture_url,
    passport_number,
    dob: date_of_birth,
    nid,
    registration_date,
    status,
    blood_group,
  } = req.body;

  try {
    let paramCount = 1;
    const params: (string | number | boolean | null)[] = [];
    const updateFields: string[] = [];

    if (name !== undefined) { updateFields.push(`name = $${paramCount++}`); params.push(name); }
    if (age !== undefined) { updateFields.push(`age = $${paramCount++}`); params.push(age); }
    if (gender !== undefined) { updateFields.push(`gender = $${paramCount++}`); params.push(gender); }
    if (mobile !== undefined) { updateFields.push(`mobile = $${paramCount++}`); params.push(mobile); }
    if (email !== undefined) { updateFields.push(`email = $${paramCount++}`); params.push(email); }
    if (address !== undefined) { updateFields.push(`address = $${paramCount++}`); params.push(address); }
    if (emergency_contact !== undefined) { updateFields.push(`emergency_contact = $${paramCount++}`); params.push(emergency_contact); }
    if (country !== undefined) { updateFields.push(`country = $${paramCount++}`); params.push(country); }
    if (has_previous_ruqyah !== undefined) { updateFields.push(`has_previous_ruqyah = $${paramCount++}`); params.push(has_previous_ruqyah); }
    if (previous_experience !== undefined) { updateFields.push(`previous_experience = $${paramCount++}`); params.push(previous_experience); }
    if (profile_picture_url !== undefined) { updateFields.push(`profile_picture_url = $${paramCount++}`); params.push(profile_picture_url); }
    if (passport_number !== undefined) { updateFields.push(`passport_number = $${paramCount++}`); params.push(passport_number); }
    if (date_of_birth !== undefined) { updateFields.push(`date_of_birth = $${paramCount++}`); params.push(date_of_birth); }
    if (nid !== undefined) { updateFields.push(`nid = $${paramCount++}`); params.push(nid); }
    if (registration_date !== undefined) { updateFields.push(`registration_date = $${paramCount++}`); params.push(registration_date); }
    if (status !== undefined) { updateFields.push(`status = $${paramCount++}`); params.push(status); }
    if (blood_group !== undefined) { updateFields.push(`blood_group = $${paramCount++}`); params.push(blood_group); }

    updateFields.push(`updated_at = CURRENT_TIMESTAMP`); // Explicitly update timestamp

    if (updateFields.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    params.push(id); // Add patient ID for WHERE clause

    const updateQuery = `UPDATE Patients SET ${updateFields.join(', ')} WHERE id = $${paramCount}`;

    const result: QueryResult = await pool.query(updateQuery, params);

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    res.status(200).json({ message: 'Patient updated successfully' });
  } catch (error) {
    console.error('Error updating patient:', error);
    res.status(500).json({ message: 'Server error updating patient' });
  }
};

// Delete patient
export const deletePatient = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const result: QueryResult = await pool.query(
      'DELETE FROM Patients WHERE id = $1',
      [id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    res.status(200).json({ message: 'Patient deleted successfully' });
  } catch (error) {
    console.error('Error deleting patient:', error);
    res.status(500).json({ message: 'Server error deleting patient' });
  }
};

// Get form structures from settings
export const getFormStructures = async (req: Request, res: Response) => {
  try {
    const rowsResult: QueryResult = await pool.query(
      "SELECT setting_value FROM Settings WHERE setting_key = 'formStructures'"
    );
    if (rowsResult.rows.length === 0) {
      return res.status(404).json({ message: 'Form structures not found' });
    }
    res.status(200).json(rowsResult.rows[0].setting_value);
  } catch (error) {
    console.error('Error fetching form structures:', error);
    res.status(500).json({ message: 'Server error fetching form structures' });
  }
};

// Update form structures in settings
export const updateFormStructures = async (req: Request, res: Response) => {
  const { formStructures } = req.body;
  if (!formStructures) {
    return res
      .status(400)
      .json({ message: 'Form structures data is required' });
  }
  try {
    const result: QueryResult = await pool.query(
      `INSERT INTO Settings (setting_key, setting_value) VALUES ('formStructures', $1)
       ON CONFLICT (setting_key) DO UPDATE SET setting_value = $2`, // PostgreSQL ON CONFLICT
      [JSON.stringify(formStructures), JSON.stringify(formStructures)]
    );
    res.status(200).json({ message: 'Form structures updated successfully' });
  } catch (error) {
    console.error('Error updating form structures:', error);
    res.status(500).json({ message: 'Server error updating form structures' });
  }
};

// Upload profile picture
export const uploadProfilePicture = async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  const imageUrl = `/uploads/${req.file.filename}`;

  try {
    const result: QueryResult = await pool.query(
      'UPDATE Patients SET profile_picture_url = $1 WHERE id = $2',
      [imageUrl, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    res
      .status(200)
      .json({ message: 'Profile picture updated successfully', imageUrl });
  } catch (error) {
    console.error('Error uploading profile picture:', error);
    res.status(500).json({ message: 'Server error uploading profile picture' });
  }
};
