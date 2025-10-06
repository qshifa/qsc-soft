import { Request, Response, NextFunction } from 'express';
import pool from '../db';

export const auditLog = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { method, originalUrl, body, ip, headers } = req;
  const userId = req.user ? req.user.id : null; // Assuming req.user is set by authenticateToken

  // Filter out sensitive data like passwords
  const filteredBody = { ...body };
  if (filteredBody.password) {
    filteredBody.password = '[REDACTED]';
  }
  if (filteredBody.password_hash) {
    filteredBody.password_hash = '[REDACTED]';
  }

  const logEntry = {
    user_id: userId,
    action: `${method} ${originalUrl}`,
    entity_type: 'Request', // Can be more specific based on route
    entity_id: null, // Can be set later if an entity ID is created/updated
    old_value: null,
    new_value: filteredBody,
    ip_address: ip,
    user_agent: headers['user-agent'],
  };

  try {
    await pool.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_value, new_value, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        logEntry.user_id,
        logEntry.action,
        logEntry.entity_type,
        logEntry.entity_id,
        logEntry.old_value ? JSON.stringify(logEntry.old_value) : null,
        logEntry.new_value ? JSON.stringify(logEntry.new_value) : null,
        logEntry.ip_address,
        logEntry.user_agent,
      ]
    );
  } catch (error) {
    console.error('Error writing audit log:', error);
    // Do not block the request if audit logging fails
  }

  next();
};
