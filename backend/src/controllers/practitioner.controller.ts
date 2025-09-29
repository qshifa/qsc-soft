import { Request, Response } from 'express';
import pool from '../db';
import { QueryResult } from 'pg'; // Import QueryResult from pg

// Get practitioner profile
export const getPractitionerProfile = async (req: Request, res: Response) => {
  const { id } = req.params; // Practitioner ID (PR001)
  try {
    const rowsResult: QueryResult = await pool.query(
      `SELECT P.id, P.name, P.specialty, P.profile_picture_url, U.email, U.role
       FROM Practitioners P
       JOIN Users U ON P.user_id = U.id
       WHERE P.id = $1`,
      [id]
    );
    if (rowsResult.rows.length === 0) {
      return res.status(404).json({ message: 'Practitioner not found' });
    }
    res.status(200).json(rowsResult.rows[0]);
  } catch (error) {
    console.error('Error fetching practitioner profile:', error);
    res
      .status(500)
      .json({ message: 'Server error fetching practitioner profile' });
  }
};

// Update practitioner profile
export const updatePractitionerProfile = async (
  req: Request,
  res: Response
) => {
  const { id } = req.params; // Practitioner ID (PR001)
  const { name, specialty, profile_picture_url } = req.body;

  try {
    const result: QueryResult = await pool.query(
      `UPDATE Practitioners SET name = $1, specialty = $2, profile_picture_url = $3
       WHERE id = $4`,
      [name, specialty, profile_picture_url, id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Practitioner not found' });
    }
    res
      .status(200)
      .json({ message: 'Practitioner profile updated successfully' });
  } catch (error) {
    console.error('Error updating practitioner profile:', error);
    res
      .status(500)
      .json({ message: 'Server error updating practitioner profile' });
  }
};

// Save diagnosis for an appointment
export const saveDiagnosis = async (req: Request, res: Response) => {
  const { id } = req.params; // Appointment ID (APP-12345)
  const {
    chief_complaints,
    diagnosis,
    practitioner_instructions,
    treatment_status,
    treatment_fee,
    amount_paid,
  } = req.body;

  try {
    const result: QueryResult = await pool.query(
      `UPDATE Appointments SET
        chief_complaints = $1, diagnosis = $2, practitioner_instructions = $3,
        treatment_status = $4, treatment_fee = $5, amount_paid = $6
       WHERE id = $7`,
      [
        chief_complaints,
        diagnosis,
        practitioner_instructions
          ? JSON.stringify(practitioner_instructions)
          : null,
        treatment_status,
        treatment_fee,
        amount_paid,
        id,
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // If treatment_status is 'Completed', update main appointment status to 'Completed'.
    if (treatment_status === 'Completed') {
      await pool.query(
        'UPDATE Appointments SET status = $1 WHERE id = $2',
        ['Completed', id]
      );
    }

    res
      .status(200)
      .json({ message: 'Diagnosis and treatment details saved successfully' });
  } catch (error) {
    console.error('Error saving diagnosis:', error);
    res.status(500).json({ message: 'Server error saving diagnosis' });
  }
};

// Save prescription for an appointment
export const savePrescription = async (req: Request, res: Response) => {
  const { id } = req.params; // Appointment ID
  const { prescription_details } = req.body; // Assuming prescription_details is a JSON object

  if (!prescription_details) {
    return res
      .status(400)
      .json({ message: 'Prescription details are required' });
  }

  try {
    const result: QueryResult = await pool.query(
      'UPDATE Appointments SET prescription_data = $1 WHERE id = $2',
      [JSON.stringify(prescription_details), id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.status(200).json({ message: 'Prescription saved successfully' });
  } catch (error) {
    console.error('Error saving prescription:', error);
    res.status(500).json({ message: 'Server error saving prescription' });
  }
};
