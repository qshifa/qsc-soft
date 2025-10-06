import { Request, Response, NextFunction } from 'express';
import pool from '../db';

export const auditLog = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { method, originalUrl, body, ip, headers } = req;

  // Filter out sensitive data like passwords immediately
  const filteredBody: Record<string, unknown> = { ...body };
  if (Object.prototype.hasOwnProperty.call(filteredBody, 'password')) {
    filteredBody.password = '[REDACTED]';
  }
  if (Object.prototype.hasOwnProperty.call(filteredBody, 'password_hash')) {
    filteredBody.password_hash = '[REDACTED]';
  }

  // Defer writing the log until after the response is finished so req.user is populated
  res.on('finish', async () => {
    const userId = req.user ? req.user.id : null;

    const logEntry = {
      user_id: userId,
      action: `${method} ${originalUrl}`,
      entity_type: 'Request' as string | null,
      entity_id: null as string | null,
      old_value: null as Record<string, unknown> | null,
      new_value: filteredBody as Record<string, unknown> | null,
      ip_address: ip,
      user_agent: headers['user-agent'] || null,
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
      // Do not block the request if audit logging fails
      console.error('Error writing audit log:', error);
    }
  });

  next();
};
