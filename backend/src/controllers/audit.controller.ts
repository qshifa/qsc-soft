import { Request, Response } from 'express';
import pool from '../db';
import { QueryResult } from 'pg'; // Import QueryResult from pg

// Get all audit logs
export const getAllAuditLogs = async (req: Request, res: Response) => {
  try {
    const result: QueryResult = await pool.query('SELECT * FROM audit_logs ORDER BY timestamp DESC');
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    res.status(500).json({ message: 'Server error fetching audit logs' });
  }
};
