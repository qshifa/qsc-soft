import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import pool from '../db';
import { QueryResult } from 'pg'; // Import QueryResult from pg

// Get all users
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const usersResult: QueryResult = await pool.query(
      'SELECT id, name, email, role, status, created_at FROM users ORDER BY created_at DESC'
    );
    res.status(200).json(usersResult.rows);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server error while fetching users' });
  }
};

// Get a single user by ID
export const getUserById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const usersResult: QueryResult = await pool.query(
      'SELECT id, name, email, role, status, created_at FROM users WHERE id = $1',
      [id]
    );
    if (usersResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json(usersResult.rows[0]);
  } catch (error) {
    console.error(`Error fetching user ${id}:`, error);
    res.status(500).json({ message: 'Server error while fetching user' });
  }
};

// Create a new user
export const createUser = async (req: Request, res: Response) => {
  const { name, email, password, role, status } = req.body;

  if (!name || !email || !password || !role || !status) {
    return res
      .status(400)
      .json({
        message: 'Please provide name, email, password, role, and status.',
      });
  }

  // Basic validation
  const validRoles = [
    'RECEPTIONIST',
    'PRACTITIONER',
    'ACCOUNTANT',
    'ADMIN',
    'PATIENT',
    'ASSISTANT',
  ];
  const validStatuses = ['Active', 'Inactive'];

  if (!validRoles.includes(role)) {
    return res.status(400).json({ message: 'Invalid role provided.' });
  }

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status provided.' });
  }

  try {
    const existingUserResult: QueryResult = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );
    if (existingUserResult.rows.length > 0) {
      return res
        .status(409)
        .json({ message: 'User with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const insertResult: QueryResult = await pool.query(
      'INSERT INTO users (name, email, password, role, status) VALUES ($1, $2, $3, $4, $5) RETURNING id', // RETURNING id for PostgreSQL
      [name, email, hashedPassword, role, status]
    );

    const insertId = insertResult.rows[0].id; // Get the returned ID

    res.status(201).json({
      message: 'User created successfully',
      user: { id: insertId, name, email, role, status },
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ message: 'Server error during user creation' });
  }
};

// Update a user
export const updateUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, email, role, status } = req.body;

  if (!name || !email || !role || !status) {
    return res
      .status(400)
      .json({ message: 'Please provide name, email, role, and status.' });
  }

  // Basic validation
  const validRoles = [
    'RECEPTIONIST',
    'PRACTITIONER',
    'ACCOUNTANT',
    'ADMIN',
    'PATIENT',
    'ASSISTANT',
  ];
  const validStatuses = ['Active', 'Inactive'];

  if (!validRoles.includes(role)) {
    return res.status(400).json({ message: 'Invalid role provided.' });
  }

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status provided.' });
  }

  try {
    const userExistsResult: QueryResult = await pool.query('SELECT id FROM users WHERE id = $1', [
      id,
    ]);
    if (userExistsResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const existingEmailResult: QueryResult = await pool.query(
      'SELECT id FROM users WHERE email = $1 AND id != $2',
      [email, id]
    );
    if (existingEmailResult.rows.length > 0) {
      return res
        .status(409)
        .json({ message: 'Email is already in use by another account' });
    }

    await pool.query(
      'UPDATE users SET name = $1, email = $2, role = $3, status = $4 WHERE id = $5',
      [name, email, role, status, id]
    );

    res.status(200).json({
      message: 'User updated successfully',
      user: { id, name, email, role, status },
    });
  } catch (error) {
    console.error(`Error updating user ${id}:`, error);
    res.status(500).json({ message: 'Server error during user update' });
  }
};

// Delete a user (soft delete)
export const deleteUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const result: QueryResult = await pool.query(
      "UPDATE users SET status = 'Inactive' WHERE id = $1",
      [id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json({ message: 'User deactivated successfully' });
  } catch (error) {
    console.error(`Error deactivating user ${id}:`, error);
    res.status(500).json({ message: 'Server error during user deactivation' });
  }
};
