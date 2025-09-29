import { Request, Response } from 'express';
import pool from '../db';
import { QueryResult } from 'pg'; // Import QueryResult from pg

// Fetch all necessary data for the application based on user role
export const getAllData = async (req: Request, res: Response) => {
  const userRole = req.user?.role;
  const userId = req.user?.id; // Get the user ID from the authenticated request

  console.log('getAllData: User Role:', userRole); // Debug log
  console.log('getAllData: User ID:', userId); // Debug log

  try {
    let queries = [];
    // Base data for all roles
    queries.push(pool.query('SELECT * FROM educational_articles'));

    // Role-specific data
    if (userRole === 'ADMIN') {
      queries.push(
        pool.query('SELECT * FROM patients'),
        pool.query('SELECT * FROM appointments'),
        pool.query('SELECT * FROM inventory_items'),
        pool.query('SELECT * FROM audit_logs'),
        pool.query('SELECT id, name, email, role, status FROM users'),
        pool.query('SELECT * FROM tasks'),
        pool.query('SELECT * FROM practitioners')
      );
    } else if (userRole === 'PRACTITIONER') {
      queries.push(
        pool.query('SELECT * FROM patients'),
        pool.query('SELECT * FROM appointments'),
        pool.query('SELECT * FROM tasks')
      );
    } else if (userRole === 'RECEPTIONIST' || userRole === 'ASSISTANT' || userRole === 'ACCOUNTANT') {
        queries.push(
        pool.query('SELECT * FROM patients'),
        pool.query('SELECT * FROM appointments'),
        pool.query('SELECT * FROM tasks')
      );
    } else if (userRole === 'PATIENT') { // Specific logic for PATIENT role
        // First, find the patient_id associated with the logged-in user_id
        queries.push(pool.query('SELECT id FROM patients WHERE user_id = $1', [userId]));
        // Then, fetch appointments for this patient_id (will be done after getting patientId)
        // And fetch tasks relevant to this patient (if any, or general tasks)
        queries.push(pool.query('SELECT * FROM tasks WHERE user_id = $1 OR role = \'PATIENT\'', [userId]));
    }


    const results: QueryResult[] = await Promise.all(queries); // Explicitly type results
    console.log('getAllData: Raw query results:', results); // Debug log

    const data: { [key: string]: any } = {};
    data.articles = results[0].rows; // Access rows property

    if (userRole === 'ADMIN') {
      data.patients = results[1].rows;
      data.appointments = results[2].rows;
      data.inventory = results[3].rows;
      data.auditLogs = results[4].rows;
      data.users = results[5].rows;
      data.tasks = results[6].rows;
      data.practitioners = results[7].rows;
    } else if (userRole === 'PRACTITIONER') {
      data.patients = results[1].rows;
      data.appointments = results[2].rows;
      data.tasks = results[3].rows;
    } else if (userRole === 'RECEPTIONIST' || userRole === 'ASSISTANT' || userRole === 'ACCOUNTANT') {
      data.patients = results[1].rows;
      data.appointments = results[2].rows;
      data.tasks = results[3].rows;
    } else if (userRole === 'PATIENT') { // Assign results for PATIENT role
        const patientRows = results[1].rows;
        const patientId = patientRows.length > 0 ? patientRows[0].id : null;

        data.patients = patientRows; // This will be an array containing the single patient profile
        data.tasks = results[2].rows; // Tasks are already fetched

        // Now fetch appointments using the retrieved patientId
        if (patientId) {
            const appointmentResult: QueryResult = await pool.query('SELECT * FROM appointments WHERE patient_id = $1', [patientId]);
            data.appointments = appointmentResult.rows;
        } else {
            data.appointments = [];
        }
    }

    console.log('getAllData: Final data sent to frontend:', data); // Debug log
    res.status(200).json(data);
  } catch (error) {
    console.error('Error fetching all data:', error);
    res.status(500).json({ message: 'Server error fetching all data' });
  }
};
