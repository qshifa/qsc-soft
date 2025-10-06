import { Request, Response } from 'express';
import pool from '../db';
import { QueryResult } from 'pg'; // Import QueryResult from pg
import { v4 as uuidv4 } from 'uuid'; // For generating QR code data
import transporter from '../utils/email';

const DEFAULT_SLOT_DURATION_MINUTES = 30;
const DEFAULT_WORKING_HOURS = {
  monday: ['09:00', '17:00'],
  tuesday: ['09:00', '17:00'],
  wednesday: ['09:00', '17:00'],
  thursday: ['09:00', '17:00'],
  friday: ['09:00', '17:00'],
  saturday: [],
  sunday: [],
};

function generateTimeSlots(startTime: string, endTime: string, duration: number): string[] {
  const slots: string[] = [];
  
  // Validate input format
  const startParts = startTime.split(':');
  const endParts = endTime.split(':');
  
  if (startParts.length !== 2 || endParts.length !== 2) {
    throw new Error('Invalid time format. Expected HH:MM format.');
  }
  
  const [startHour, startMinute] = startParts.map(Number);
  const [endHour, endMinute] = endParts.map(Number);
  
  // Validate time values
  if (isNaN(startHour) || isNaN(startMinute) || isNaN(endHour) || isNaN(endMinute) ||
      startHour < 0 || startHour > 23 || endHour < 0 || endHour > 23 ||
      startMinute < 0 || startMinute > 59 || endMinute < 0 || endMinute > 59) {
    throw new Error('Invalid time values. Hours must be 0-23, minutes must be 0-59.');
  }

  let currentHour = startHour;
  let currentMinute = startMinute;

  while (currentHour < endHour || (currentHour === endHour && currentMinute < endMinute)) {
    const formattedHour = String(currentHour).padStart(2, '0');
    const formattedMinute = String(currentMinute).padStart(2, '0');
    slots.push(`${formattedHour}:${formattedMinute}`);

    currentMinute += duration;
    if (currentMinute >= 60) {
      currentHour += Math.floor(currentMinute / 60);
      currentMinute %= 60;
    }
  }
  return slots;
}

// Create a new appointment
export const createAppointment = async (req: Request, res: Response) => {
  const {
    patient_id,
    practitioner_id,
    date,
    time,
    notes,
    consultation_fee,
    treatment_fee,
    amount_paid,
    practitioner_instructions,
    chief_complaints,
    selected_chief_complaints,
    is_abroad_patient,
    representative_name,
    representative_relation,
    representative_mobile,
    additionalMembers, // Array of additional members
  } = req.body;

  if (!patient_id || !date || !time || consultation_fee === undefined) {
    return res
      .status(400)
      .json({
        message: 'Patient ID, date, time, and consultation fee are required',
      });
  }

  try {
    // Validate patient missedAppointmentCount and require reasonForRebooking if > 0.
    const patientResult: QueryResult = await pool.query(
      'SELECT missed_appointment_count FROM Patients WHERE id = $1',
      [patient_id]
    );
    if (patientResult.rows.length === 0) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    const patient = patientResult.rows[0];
    if (
      patient.missed_appointment_count > 0 &&
      !req.body.reason_for_rebooking
    ) {
      return res
        .status(400)
        .json({
          message:
            'Reason for rebooking is required for patients with missed appointments',
        });
    }

    // Check for double booking
    let checkConflictQuery = 'SELECT id FROM Appointments WHERE date = $1 AND time = $2 AND status IN ($3, $4, $5, $6, $7)';
    const checkConflictParams: (string | boolean)[] = [
        date,
        time,
        'Pending',
        'Confirmed',
        'Verified',
        'Checked-in',
        'In Progress',
    ];

    if (practitioner_id) {
        checkConflictQuery += ' AND practitioner_id = $8';
        checkConflictParams.push(practitioner_id);
    }

    const conflictingAppointmentsResult: QueryResult = await pool.query(
        checkConflictQuery,
        checkConflictParams
    );

    if (conflictingAppointmentsResult.rows.length > 0) {
        return res.status(409).json({ message: 'This time slot is already booked.' });
    }

    const appointmentId = uuidv4(); // Generate a unique UUID for appointment ID
    const qr_code_data = uuidv4(); // Generate a unique QR code data

    // Calculate consultation_fee based on the number of additionalMembers.
    const parsedConsultationFee = parseFloat(consultation_fee);
    if (isNaN(parsedConsultationFee) || parsedConsultationFee < 0) {
      return res.status(400).json({ message: 'Invalid consultation fee. Must be a positive number.' });
    }
    
    let finalConsultationFee = parsedConsultationFee;
    if (additionalMembers && additionalMembers.length > 0) {
      // Example: Add a fixed amount per additional member or a percentage
      finalConsultationFee += additionalMembers.length * 50; // Example: $50 per additional member
    }

    const insertResult: QueryResult = await pool.query(
      `INSERT INTO Appointments (
        id, patient_id, practitioner_id, date, time, notes, qr_code_data,
        consultation_fee, treatment_fee, amount_paid, practitioner_instructions,
        chief_complaints, selected_chief_complaints, is_abroad_patient,
        representative_name, representative_relation, representative_mobile
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)`,
      [
        appointmentId,
        patient_id,
        practitioner_id,
        date,
        time,
        notes,
        qr_code_data,
        finalConsultationFee,
        treatment_fee,
        amount_paid,
        practitioner_instructions
          ? JSON.stringify(practitioner_instructions)
          : null,
        chief_complaints,
        selected_chief_complaints
          ? JSON.stringify(selected_chief_complaints)
          : null,
        is_abroad_patient,
        representative_name,
        representative_relation,
        representative_mobile,
      ]
    );

    // Create associated AdditionalMembers records if provided.
    if (additionalMembers && additionalMembers.length > 0) {
      const memberInserts = additionalMembers.map((member: any) =>
        pool.query(
          'INSERT INTO AdditionalMembers (appointment_id, name, age, relation, status) VALUES ($1, $2, $3, $4, $5)',
          [
            appointmentId,
            member.name,
            member.age,
            member.relation,
            member.status || 'Pending',
          ]
        )
      );
      await Promise.all(memberInserts);
    }

    // Send confirmation email
    const patientEmailResult: QueryResult = await pool.query(
      'SELECT email FROM Patients WHERE id = $1',
      [patient_id]
    );
    if (patientEmailResult.rows.length > 0) {
      const patientEmail = patientEmailResult.rows[0].email;
      if (patientEmail) {
        await transporter.sendMail({
          from: process.env.EMAIL_FROM,
          to: patientEmail,
          subject: 'Appointment Confirmation',
          html: `Your appointment on ${date} at ${time} has been successfully booked.`,
        });
      }
    }

    res
      .status(201)
      .json({
        message: 'Appointment created successfully',
        appointmentId,
        qr_code_data,
      });
  } catch (error) {
    console.error('Error creating appointment:', error);
    res
      .status(500)
      .json({ message: 'Server error during appointment creation' });
  }
};

// Get all appointments with search and filter
export const getAllAppointments = async (req: Request, res: Response) => {
  const { patientName, patientId, date, status } = req.query;
  let { sort_by = 'date', sort_order = 'ASC' } = req.query;

  // Whitelist allowed sort_by columns to prevent SQL injection
  const allowedSortBy = [
    'id',
    'patient_id',
    'practitioner_id',
    'date',
    'time',
    'status',
    'serial_number',
    'payment_status',
    'created_at',
  ];
  if (!allowedSortBy.includes(sort_by as string)) {
    sort_by = 'date'; // Default to 'date' if an invalid sort_by is provided
  }

  // Validate sort_order
  const allowedSortOrder = ['ASC', 'DESC'];
  if (!allowedSortOrder.includes((sort_order as string).toUpperCase())) {
    sort_order = 'ASC'; // Default to 'ASC' if an invalid sort_order is provided
  }

  let query = `
    SELECT A.*, P.name AS patient_name, PR.name AS practitioner_name
    FROM Appointments A
    JOIN Patients P ON A.patient_id = P.id
    LEFT JOIN Practitioners PR ON A.practitioner_id = PR.id
    WHERE 1=1
  `;
  const params: (string | boolean)[] = [];
  let paramCount = 1;

  if (patientName) {
    query += ` AND P.name ILIKE $${paramCount++}`; // ILIKE for case-insensitive search in PostgreSQL
    params.push(`%${patientName}%`);
  }
  if (patientId) {
    query += ` AND A.patient_id = $${paramCount++}`;
    params.push(patientId as string);
  }
  if (date) {
    query += ` AND A.date = $${paramCount++}`;
    params.push(date as string);
  }
  if (status) {
    query += ` AND A.status = $${paramCount++}`;
    params.push(status as string);
  }

  query += ` ORDER BY A.${sort_by} ${sort_order}`;

  try {
    const rowsResult: QueryResult = await pool.query(query, params);
    res.status(200).json(rowsResult.rows);
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({ message: 'Server error fetching appointments' });
  }
};

// Get appointment by ID
export const getAppointmentById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const rowsResult: QueryResult = await pool.query(
      `SELECT A.*, P.name AS patient_name, PR.name AS practitioner_name
       FROM Appointments A
       JOIN Patients P ON A.patient_id = P.id
       LEFT JOIN Practitioners PR ON A.practitioner_id = PR.id
       WHERE A.id = $1`,
      [id]
    );
    if (rowsResult.rows.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.status(200).json(rowsResult.rows[0]);
  } catch (error) {
    console.error('Error fetching appointment by ID:', error);
    res.status(500).json({ message: 'Server error fetching appointment' });
  }
};

// Update appointment
export const updateAppointment = async (req: Request, res: Response) => {
  const { id } = req.params;
  const {
    practitioner_id,
    date,
    time,
    notes,
    status,
    payment_status,
    consultation_fee,
    treatment_fee,
    amount_paid,
    treatment_status,
    practitioner_instructions,
    chief_complaints,
    selected_chief_complaints,
    diagnosis,
    cancellation_reason,
    reason_for_rebooking,
    is_abroad_patient,
    representative_name,
    representative_relation,
    representative_mobile,
    call_count,
    missed_turn,
  } = req.body;

  try {
    let paramCount = 1;
    const params: (string | number | boolean | null)[] = [];
    const updateFields: string[] = [];

    if (practitioner_id !== undefined) { updateFields.push(`practitioner_id = $${paramCount++}`); params.push(practitioner_id); }
    if (date !== undefined) { updateFields.push(`date = $${paramCount++}`); params.push(date); }
    if (time !== undefined) { updateFields.push(`time = $${paramCount++}`); params.push(time); }
    if (notes !== undefined) { updateFields.push(`notes = $${paramCount++}`); params.push(notes); }
    if (status !== undefined) { updateFields.push(`status = $${paramCount++}`); params.push(status); }
    if (payment_status !== undefined) { updateFields.push(`payment_status = $${paramCount++}`); params.push(payment_status); }
    if (consultation_fee !== undefined) { updateFields.push(`consultation_fee = $${paramCount++}`); params.push(consultation_fee); }
    if (treatment_fee !== undefined) { updateFields.push(`treatment_fee = $${paramCount++}`); params.push(treatment_fee); }
    if (amount_paid !== undefined) { updateFields.push(`amount_paid = $${paramCount++}`); params.push(amount_paid); }
    if (treatment_status !== undefined) { updateFields.push(`treatment_status = $${paramCount++}`); params.push(treatment_status); }
    if (practitioner_instructions !== undefined) { updateFields.push(`practitioner_instructions = $${paramCount++}`); params.push(practitioner_instructions ? JSON.stringify(practitioner_instructions) : null); }
    if (chief_complaints !== undefined) { updateFields.push(`chief_complaints = $${paramCount++}`); params.push(chief_complaints); }
    if (selected_chief_complaints !== undefined) { updateFields.push(`selected_chief_complaints = $${paramCount++}`); params.push(selected_chief_complaints ? JSON.stringify(selected_chief_complaints) : null); }
    if (diagnosis !== undefined) { updateFields.push(`diagnosis = $${paramCount++}`); params.push(diagnosis); }
    if (cancellation_reason !== undefined) { updateFields.push(`cancellation_reason = $${paramCount++}`); params.push(cancellation_reason); }
    if (reason_for_rebooking !== undefined) { updateFields.push(`reason_for_rebooking = $${paramCount++}`); params.push(reason_for_rebooking); }
    if (is_abroad_patient !== undefined) { updateFields.push(`is_abroad_patient = $${paramCount++}`); params.push(is_abroad_patient); }
    if (representative_name !== undefined) { updateFields.push(`representative_name = $${paramCount++}`); params.push(representative_name); }
    if (representative_relation !== undefined) { updateFields.push(`representative_relation = $${paramCount++}`); params.push(representative_relation); }
    if (representative_mobile !== undefined) { updateFields.push(`representative_mobile = $${paramCount++}`); params.push(representative_mobile); }
    if (call_count !== undefined) { updateFields.push(`call_count = $${paramCount++}`); params.push(call_count); }
    if (missed_turn !== undefined) { updateFields.push(`missed_turn = $${paramCount++}`); params.push(missed_turn); }

    updateFields.push(`updated_at = CURRENT_TIMESTAMP`); // Explicitly update timestamp

    if (updateFields.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    params.push(id); // Add appointment ID for WHERE clause

    const updateQuery = `UPDATE Appointments SET ${updateFields.join(', ')} WHERE id = $${paramCount}`;

    const result: QueryResult = await pool.query(updateQuery, params);

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.status(200).json({ message: 'Appointment updated successfully' });
  } catch (error) {
    console.error('Error updating appointment:', error);
    res.status(500).json({ message: 'Server error updating appointment' });
  }
};

// Delete appointment
export const deleteAppointment = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const result: QueryResult = await pool.query(
      'DELETE FROM Appointments WHERE id = $1',
      [id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.status(200).json({ message: 'Appointment deleted successfully' });
  } catch (error) {
    console.error('Error deleting appointment:', error);
    res.status(500).json({ message: 'Server error deleting appointment' });
  }
};

// Get available time slots for a given date
export const getAvailableSlots = async (req: Request, res: Response) => {
  const { date, practitionerId } = req.query; // date format YYYY-MM-DD

  if (!date) {
    return res
      .status(400)
      .json({ message: 'Date is required' });
  }

  try {
    const dayOfWeek = new Date(date as string)
      .toLocaleString('en-US', { weekday: 'long' })
      .toLowerCase();

    let allPossibleSlots: string[] = [];
    if (practitionerId) {
      // Attempt to fetch practitioner's specific schedule if available
      const practitionerResult: QueryResult = await pool.query(
        'SELECT schedule FROM Practitioners WHERE id = $1',
        [practitionerId]
      );

      if (practitionerResult.rows.length > 0 && practitionerResult.rows[0].schedule) {
        try {
          const practitionerSchedule = JSON.parse(practitionerResult.rows[0].schedule); // Assuming schedule is stored as JSON string
          const daySchedule = practitionerSchedule[dayOfWeek];
          if (daySchedule && Array.isArray(daySchedule) && daySchedule.length === 2) {
            allPossibleSlots = generateTimeSlots(daySchedule[0], daySchedule[1], DEFAULT_SLOT_DURATION_MINUTES);
          }
        } catch (error) {
          console.error('Error parsing practitioner schedule:', error);
          // Fall back to default schedule if parsing fails
        }
      }
    }

    // If no specific practitioner schedule or invalid, use default working hours
    if (allPossibleSlots.length === 0) {
      const defaultDaySchedule = DEFAULT_WORKING_HOURS[dayOfWeek as keyof typeof DEFAULT_WORKING_HOURS];
      if (defaultDaySchedule && defaultDaySchedule.length === 2) {
        allPossibleSlots = generateTimeSlots(defaultDaySchedule[0], defaultDaySchedule[1], DEFAULT_SLOT_DURATION_MINUTES);
      }
    }

    let bookedSlotsQuery = 'SELECT time FROM Appointments WHERE date = $1 AND status IN ($2, $3, $4, $5, $6)';
    const bookedSlotsParams: (string | boolean)[] = [
        date as string,
        'Pending',
        'Confirmed',
        'Verified',
        'Checked-in',
        'In Progress',
    ];

    if (practitionerId) {
        bookedSlotsQuery += ' AND practitioner_id = $7';
        bookedSlotsParams.push(practitionerId as string);
    }

    const bookedSlotsResult: QueryResult = await pool.query(
      bookedSlotsQuery,
      bookedSlotsParams
    );

    const bookedTimes = new Set(bookedSlotsResult.rows.map((slot: any) => slot.time)); // Explicitly type slot as any

    const availableSlots = allPossibleSlots.filter(
      (slot: string) => !bookedTimes.has(slot)
    );

    res.status(200).json({ date, availableSlots });
  } catch (error) {
    console.error('Error fetching available slots:', error);
    res.status(500).json({ message: 'Server error fetching available slots' });
  }
};

// Update only the appointment status
export const updateAppointmentStatus = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, cancellation_reason } = req.body;

  if (!status) {
    return res.status(400).json({ message: 'Status is required' });
  }

  const client = await pool.connect(); // Get a client from the pool
  try {
    await client.query('BEGIN'); // Start transaction

    let updateFields: string[] = ['status = $1'];
    const params: (string | number | boolean)[] = [status];
    let paramCount = 2; // Start from $2 for additional fields

    if (status === 'Cancelled') {
      if (!cancellation_reason) {
        return res
          .status(400)
          .json({
            message:
              'Cancellation reason is required for cancelled appointments',
          });
      }
      updateFields.push(`cancellation_reason = $${paramCount++}`);
      params.push(cancellation_reason);
    }

    if (status === 'Checked-in') {
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      // Use a more robust approach to prevent race conditions
      const serialResult: QueryResult = await client.query(
        `WITH next_serial AS (
          SELECT COALESCE(MAX(serial_number), 0) + 1 AS next_num
          FROM Appointments 
          WHERE date = $1
          FOR UPDATE
        )
        SELECT next_num FROM next_serial`,
        [today]
      );
      const nextSerialNumber = serialResult.rows[0].next_num;
      updateFields.push(`serial_number = $${paramCount++}`);
      params.push(nextSerialNumber);
    }

    params.push(id); // Add appointment ID for WHERE clause, this will be the last parameter

    const updateQuery = `UPDATE Appointments SET ${updateFields.join(', ')} WHERE id = $${paramCount}`;

    const result: QueryResult = await client.query(
      updateQuery,
      params
    );

    if (result.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Appointment not found' });
    }

    await client.query('COMMIT');
    res
      .status(200)
      .json({ message: `Appointment status updated to ${status}` });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error updating appointment status:', error);
    res
      .status(500)
      .json({ message: 'Server error updating appointment status' });
  } finally {
    client.release();
  }
};

// End of Day Processing
export const endOfDayProcessing = async (req: Request, res: Response) => {
  const { date } = req.body; // Optional date, defaults to today

  const processDate = date || new Date().toISOString().split('T')[0]; // YYYY-MM-DD

  try {
    // Find all appointments for the day with missed_turn = true
    const missedAppointmentsResult: QueryResult = await pool.query(
      'SELECT id, patient_id FROM Appointments WHERE date = $1 AND missed_turn = TRUE AND status != $2',
      [processDate, 'Cancelled']
    );

    for (const appt of missedAppointmentsResult.rows) {
      // Update their status to Cancelled with reason 'No-show'
      await pool.query(
        'UPDATE Appointments SET status = $1, cancellation_reason = $2 WHERE id = $3',
        ['Cancelled', 'No-show', appt.id]
      );
      // Increment the missedAppointmentCount for the corresponding patient
      await pool.query(
        'UPDATE Patients SET missed_appointment_count = missed_appointment_count + 1 WHERE id = $1',
        [appt.patient_id]
      );
    }

    res
      .status(200)
      .json({
        message: `End-of-day processing completed for ${processDate}. ${missedAppointmentsResult.rows.length} appointments marked as no-show.`,
      });
  } catch (error) {
    console.error('Error during end-of-day processing:', error);
    res
      .status(500)
      .json({ message: 'Server error during end-of-day processing' });
  }
};
