import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../db';
import { QueryResult, PoolClient } from 'pg'; // Import QueryResult and PoolClient from pg

// Register a new user
export const register = async (req: Request, res: Response) => {
  console.log('Register request received:', req.body);
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  let client: PoolClient | null = null; // Initialize client for transaction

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

    const insertUserResult: QueryResult = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id', // RETURNING id for PostgreSQL
      [name, email, hashedPassword, role]
    );

    const userId = insertUserResult.rows[0].id; // Get the returned ID

    // Optionally create a practitioner entry if the role is 'Practitioner'
    if (role === 'Practitioner') {
      client = await pool.connect(); // Get a client for the transaction
      try {
        await client.query('BEGIN'); // Start transaction
        // Lock the table to prevent race conditions when generating the next ID
        // PostgreSQL equivalent for 'FOR UPDATE' on a SELECT
        const lastPractitionerResult: QueryResult = await client.query(
          'SELECT id FROM Practitioners ORDER BY id DESC LIMIT 1 FOR UPDATE'
        );
        let nextPractitionerId = 'PR001';
        if (lastPractitionerResult.rows.length > 0) {
          const lastId = lastPractitionerResult.rows[0].id;
          const numStr = lastId.replace('PR', '');
          const num = parseInt(numStr, 10);
          
          if (isNaN(num) || num < 0) {
            throw new Error(`Invalid practitioner ID format in database: ${lastId}`);
          }
          
          nextPractitionerId = `PR${String(num + 1).padStart(3, '0')}`;
        }
        await client.query(
          'INSERT INTO Practitioners (id, user_id, name) VALUES ($1, $2, $3)',
          [nextPractitionerId, userId, name]
        );
        await client.query('COMMIT'); // Commit transaction
      } catch (error) {
        if (client) {
          await client.query('ROLLBACK'); // Rollback transaction on error
        }
        throw error; // Rethrow the error to be caught by the outer catch block
      } finally {
        if (client) {
          client.release(); // Release the client back to the pool
          client = null; // Reset client to null after release
        }
      }
    }

    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is missing in environment variables');
      throw new Error('JWT_SECRET is missing in environment variables');
    }

    const token = jwt.sign(
      { id: userId, role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: userId,
        name,
        email,
        role,
      },
    });
  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// Login a user
export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const usersResult: QueryResult = await pool.query(
      'SELECT id, name, email, password, role, status FROM users WHERE email = $1',
      [email]
    );

    if (usersResult.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = usersResult.rows[0];

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.status === 'Inactive') {
      return res
        .status(403)
        .json({ message: 'Account is inactive. Please contact support.' });
    }

    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is missing in environment variables');
      throw new Error('JWT_SECRET is missing in environment variables');
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res
      .status(200)
      .json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
  } catch (error) {
    console.error('Error logging in user:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// Get authenticated user's details
export const getMe = async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({ message: 'User not authenticated' });
  }

  try {
    const usersResult: QueryResult = await pool.query(
      'SELECT id, name, email, role, status FROM users WHERE id = $1',
      [req.user.id]
    );

    if (usersResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = usersResult.rows[0];
    res.status(200).json({ user });
  } catch (error) {
    console.error('Error fetching user details:', error);
    res.status(500).json({ message: 'Server error fetching user details' });
  }
};
