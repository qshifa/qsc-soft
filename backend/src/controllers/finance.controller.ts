import { Request, Response } from 'express';
import pool from '../db';
import { QueryResult, PoolClient } from 'pg'; // Import QueryResult and PoolClient from pg
import { io } from '../index'; // Import the Socket.IO instance

// Create a new invoice
export const createInvoice = async (req: Request, res: Response) => {
  const { appointment_id, patient_id, total_amount, payment_status } =
    req.body;

  if (!appointment_id || !patient_id || !total_amount) {
    return res
      .status(400)
      .json({ message: 'Appointment ID, patient ID, and total amount are required' });
  }

  try {
    const result: QueryResult = await pool.query(
      'INSERT INTO invoices (appointment_id, patient_id, total_amount, payment_status) VALUES ($1, $2, $3, $4) RETURNING id', // RETURNING id for PostgreSQL
      [appointment_id, patient_id, total_amount, payment_status || 'Unpaid']
    );
    res.status(201).json({
      message: 'Invoice created successfully',
      invoiceId: result.rows[0].id, // Access the returned ID
    });
  } catch (error) {
    console.error('Error creating invoice:', error);
    res.status(500).json({ message: 'Server error creating invoice' });
  }
};

// Get all invoices
export const getAllInvoices = async (req: Request, res: Response) => {
  try {
    const invoicesResult: QueryResult = await pool.query('SELECT * FROM invoices');
    res.status(200).json(invoicesResult.rows);
  } catch (error) {
    console.error('Error fetching invoices:', error);
    res.status(500).json({ message: 'Server error fetching invoices' });
  }
};

// Get invoice by ID
export const getInvoiceById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const invoicesResult: QueryResult = await pool.query(
      'SELECT * FROM invoices WHERE id = $1',
      [id]
    );
    if (invoicesResult.rows.length === 0) {
      return res.status(404).json({ message: 'Invoice not found' });
    }
    res.status(200).json(invoicesResult.rows[0]);
  } catch (error) {
    console.error(`Error fetching invoice ${id}:`, error);
    res.status(500).json({ message: 'Server error fetching invoice' });
  }
};

// Update an invoice
export const updateInvoice = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { total_amount, payment_status } = req.body;

  if (!total_amount || !payment_status) {
    return res
      .status(400)
      .json({ message: 'Total amount and payment status are required' });
  }

  try {
    const result: QueryResult = await pool.query(
      'UPDATE invoices SET total_amount = $1, payment_status = $2 WHERE id = $3',
      [total_amount, payment_status, id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Invoice not found' });
    }
    res.status(200).json({ message: 'Invoice updated successfully' });
  } catch (error) {
    console.error(`Error updating invoice ${id}:`, error);
    res.status(500).json({ message: 'Server error updating invoice' });
  }
};

// Delete an invoice
export const deleteInvoice = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const result: QueryResult = await pool.query(
      'DELETE FROM invoices WHERE id = $1',
      [id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Invoice not found' });
    }
    res.status(200).json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    console.error(`Error deleting invoice ${id}:`, error);
    res.status(500).json({ message: 'Server error deleting invoice' });
  }
};

// Accept payment for an appointment
export const acceptPayment = async (req: Request, res: Response) => {
  const { appointmentId } = req.body;

  if (!appointmentId) {
    return res.status(400).json({ message: 'Appointment ID is required' });
  }

  const client: PoolClient = await pool.connect(); // Get a client from the pool
  try {
    await client.query('BEGIN'); // Start transaction

    // Get appointment details to determine full fee
    const appointmentResult: QueryResult = await client.query(
      'SELECT patient_id, consultation_fee, treatment_fee FROM Appointments WHERE id = $1 FOR UPDATE', // FOR UPDATE for row-level lock
      [appointmentId]
    );

    if (appointmentResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const appointment = appointmentResult.rows[0];
    const fullFee =
      (appointment.consultation_fee || 0) + (appointment.treatment_fee || 0);

    // Update payment_status to 'Paid' and amount_paid to the full fee.
    await client.query(
      'UPDATE Appointments SET payment_status = $1, amount_paid = $2 WHERE id = $3',
      ['Paid', fullFee, appointmentId]
    );

    // Create an invoice
    await client.query(
      'INSERT INTO invoices (appointment_id, patient_id, total_amount, payment_status) VALUES ($1, $2, $3, $4)',
      [appointmentId, appointment.patient_id, fullFee, 'Paid']
    );

    await client.query('COMMIT'); // Commit transaction

    io.emit('payment_accepted', {
      appointmentId,
      status: 'Paid',
      amountPaid: fullFee,
    });

    res
      .status(200)
      .json({
        message: 'Payment accepted successfully',
        appointmentId,
        amountPaid: fullFee,
      });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error accepting payment:', error);
    res.status(500).json({ message: 'Server error accepting payment' });
  } finally {
    client.release();
  }
};
