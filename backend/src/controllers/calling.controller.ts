import { Request, Response } from 'express';
import pool from '../db';
import { QueryResult } from 'pg'; // Import QueryResult from pg
import { io } from '../index'; // Import the Socket.IO instance

// Store active timers for no-show logic
const noShowTimers: { [appointmentId: string]: NodeJS.Timeout } = {};

// Cleanup function to clear all timers (should be called on server shutdown)
export const cleanupTimers = () => {
  Object.keys(noShowTimers).forEach(appointmentId => {
    clearTimeout(noShowTimers[appointmentId]);
    delete noShowTimers[appointmentId];
  });
};

// Call the next patient in the queue
export const callNextPatient = async (req: Request, res: Response) => {
  try {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    // Logic: Find the patient with the lowest serial_number who is 'Checked-in' and not 'missed_turn'.
    const appointmentsResult: QueryResult = await pool.query(
      `SELECT id, patient_id, call_count
       FROM Appointments
       WHERE date = $1 AND status = 'Checked-in' AND missed_turn = FALSE
       ORDER BY serial_number ASC
       LIMIT 1`,
      [today]
    );

    if (appointmentsResult.rows.length === 0) {
      return res
        .status(404)
        .json({ message: 'No patients in the queue to call.' });
    }

    const appointment = appointmentsResult.rows[0];
    const newCallCount = appointment.call_count + 1;

    // Increment the patient's call_count.
    await pool.query('UPDATE Appointments SET call_count = $1 WHERE id = $2', [
      newCallCount,
      appointment.id,
    ]);

    // Broadcast a patient_called event via WebSocket to all clients with the appointmentId.
    io.emit('patient_called', {
      appointmentId: appointment.id,
      callCount: newCallCount,
    });
    console.log(
      `Patient ${appointment.id} called. Call count: ${newCallCount}`
    );

    // Start a server-side timer (e.g., 3 minutes). If the patient doesn't check in for payment or diagnosis, trigger the handleNoShow logic.
    // Clear any existing timer for this appointment first
    if (noShowTimers[appointment.id]) {
      clearTimeout(noShowTimers[appointment.id]);
    }

    noShowTimers[appointment.id] = setTimeout(
      async () => {
        console.log(`No-show timer for ${appointment.id} expired.`);
        await handleNoShowLogic(appointment.id, newCallCount);
      },
      3 * 60 * 1000
    ); // 3 minutes

    res
      .status(200)
      .json({
        message: 'Next patient called',
        appointmentId: appointment.id,
        callCount: newCallCount,
      });
  } catch (error) {
    console.error('Error calling next patient:', error);
    res.status(500).json({ message: 'Server error calling patient' });
  }
};

// Helper function for no-show logic
async function handleNoShowLogic(
  appointmentId: string,
  currentCallCount: number
) {
  try {
    const appointmentResult: QueryResult = await pool.query(
      'SELECT patient_id, call_count FROM Appointments WHERE id = $1',
      [appointmentId]
    );

    if (appointmentResult.rows.length === 0) return; // Appointment might have been deleted or updated

    const appointment = appointmentResult.rows[0];

    if (appointment.call_count === 1) {
      // If call_count was 1, re-trigger the call logic for the same patient.
      // This means we increment call_count to 2 and re-emit the event.
      await pool.query('UPDATE Appointments SET call_count = 2 WHERE id = $1', [
        appointmentId,
      ]);
      io.emit('patient_called', { appointmentId: appointmentId, callCount: 2 });
      console.log(`Patient ${appointmentId} re-called (second attempt).`);

      // Restart the timer for the second call
      if (noShowTimers[appointmentId]) {
        clearTimeout(noShowTimers[appointmentId]);
      }
      noShowTimers[appointmentId] = setTimeout(
        async () => {
          console.log(
            `No-show timer for ${appointmentId} (second call) expired.`
          );
          await handleNoShowLogic(appointmentId, 2); // Pass current call count as 2
        },
        3 * 60 * 1000
      ); // 3 minutes
    } else if (appointment.call_count >= 2) {
      // If call_count was 2, set missed_turn = true and broadcast an update.
      await pool.query(
        'UPDATE Appointments SET missed_turn = TRUE WHERE id = $1',
        [appointmentId]
      );
      io.emit('appointment_updated', {
        appointmentId: appointmentId,
        missedTurn: true,
      });
      console.log(`Patient ${appointmentId} marked as missed turn.`);
      // Clear the timer as no more calls will be made for this no-show
      if (noShowTimers[appointmentId]) {
        clearTimeout(noShowTimers[appointmentId]);
        delete noShowTimers[appointmentId];
      }
    }
  } catch (error) {
    console.error('Error in handleNoShowLogic:', error);
  }
}

// Manually trigger no-show logic (e.g., if receptionist marks as no-show)
export const handleNoShow = async (req: Request, res: Response) => {
  const { appointmentId } = req.body;

  if (!appointmentId) {
    return res.status(400).json({ message: 'Appointment ID is required' });
  }

  try {
    const appointmentResult: QueryResult = await pool.query(
      'SELECT call_count FROM Appointments WHERE id = $1',
      [appointmentId]
    );

    if (appointmentResult.rows.length === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const currentCallCount = appointmentResult.rows[0].call_count;
    await handleNoShowLogic(appointmentId, currentCallCount);

    res
      .status(200)
      .json({ message: 'No-show logic triggered for appointment' });
  } catch (error) {
    console.error('Error manually handling no-show:', error);
    res.status(500).json({ message: 'Server error handling no-show' });
  }
};

// Broadcast general announcements via WebSocket
export const broadcastAnnouncement = async (req: Request, res: Response) => {
  const { message } = req.body;

  if (!message) {
    return res
      .status(400)
      .json({ message: 'Announcement message is required' });
  }

  try {
    io.emit('general_announcement', {
      message,
      timestamp: new Date().toISOString(),
    });
    res.status(200).json({ message: 'Announcement broadcasted successfully' });
  } catch (error) {
    console.error('Error broadcasting announcement:', error);
    res.status(500).json({ message: 'Server error broadcasting announcement' });
  }
};
