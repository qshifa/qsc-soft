import { Request, Response } from 'express';
import pool from '../db';
import { QueryResult } from 'pg'; // Import QueryResult from pg

// Get audit logs with optional filters and pagination
export const getAllAuditLogs = async (req: Request, res: Response) => {
  try {
    const { userId, actionType, entityType, startDate, endDate } = req.query;
    const page = Math.max(parseInt((req.query.page as string) || '1', 10), 1);
    const limit = Math.min(Math.max(parseInt((req.query.limit as string) || '10', 10), 1), 100);
    const offset = (page - 1) * limit;

    let whereClauses: string[] = [];
    const params: (string | number | Date | null)[] = [];
    let paramCount = 1;

    if (userId) {
      whereClauses.push(`a.user_id = $${paramCount++}`);
      params.push(userId as string);
    }
    if (actionType) {
      whereClauses.push(`a.action ILIKE $${paramCount++}`);
      params.push(`%${actionType}%`);
    }
    if (entityType) {
      whereClauses.push(`a.entity_type = $${paramCount++}`);
      params.push(entityType as string);
    }
    if (startDate) {
      whereClauses.push(`a.timestamp >= $${paramCount++}`);
      params.push(new Date(startDate as string));
    }
    if (endDate) {
      whereClauses.push(`a.timestamp <= $${paramCount++}`);
      params.push(new Date(endDate as string));
    }

    const where = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // Total count
    const countResult: QueryResult = await pool.query(
      `SELECT COUNT(*) AS total FROM audit_logs a ${where}`,
      params
    );
    const total = parseInt(countResult.rows[0].total, 10) || 0;

    // Paged result with user name
    const pagedParams = [...params, limit, offset];
    const logsResult: QueryResult = await pool.query(
      `SELECT a.*, u.name AS user_name
       FROM audit_logs a
       LEFT JOIN users u ON a.user_id = u.id
       ${where}
       ORDER BY a.timestamp DESC
       LIMIT $${paramCount++} OFFSET $${paramCount++}`,
      pagedParams
    );

    // Normalize payload for frontend expectations
    const logs = logsResult.rows.map((row: any) => ({
      id: row.id,
      timestamp: row.timestamp,
      userId: row.user_id?.toString() || '',
      userName: row.user_name || 'Unknown',
      actionType: (row.action || '').split(' ')[0] || '',
      entityType: row.entity_type || 'Request',
      entityId: row.entity_id || null,
      details: row.new_value ? JSON.stringify(row.new_value) : '',
      ipAddress: row.ip_address || null,
    }));

    res.status(200).json({ logs, total });
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    res.status(500).json({ message: 'Server error fetching audit logs' });
  }
};
