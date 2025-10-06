import { Request, Response } from 'express';
import pool from '../db';
import { QueryResult, PoolClient } from 'pg'; // Import QueryResult and PoolClient from pg

// Create a new task
export const createTask = async (req: Request, res: Response) => {
  const { text, role, user_id } = req.body; // role should come from authenticated user or request body

  if (!text || !role) {
    return res.status(400).json({ message: 'Task text and role are required' });
  }

  try {
    const result: QueryResult = await pool.query(
      'INSERT INTO Tasks (text, role, user_id) VALUES ($1, $2, $3) RETURNING id', // RETURNING id for PostgreSQL
      [text, role, user_id]
    );
    res
      .status(201)
      .json({ message: 'Task created successfully', taskId: result.rows[0].id }); // Access the returned ID
  } catch (error) {
    console.error('Error creating task:', error);
    res.status(500).json({ message: 'Server error creating task' });
  }
};

// Get all tasks (can be filtered by role)
export const getAllTasks = async (req: Request, res: Response) => {
  const { role } = req.query;
  let query = 'SELECT * FROM Tasks WHERE 1=1';
  const params: string[] = [];
  let paramCount = 1;

  if (role) {
    query += ` AND role = $${paramCount++}`;
    params.push(role as string);
  }

  query += ' ORDER BY "order" ASC'; // Default sorting, double quotes for column name

  try {
    const rowsResult: QueryResult = await pool.query(query, params);
    res.status(200).json(rowsResult.rows);
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({ message: 'Server error fetching tasks' });
  }
};

// Get task by ID
export const getTaskById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const rowsResult: QueryResult = await pool.query(
      'SELECT * FROM Tasks WHERE id = $1',
      [id]
    );
    if (rowsResult.rows.length === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.status(200).json(rowsResult.rows[0]);
  } catch (error) {
    console.error('Error fetching task by ID:', error);
    res.status(500).json({ message: 'Server error fetching task' });
  }
};

// Update a task
export const updateTask = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { text, is_completed, role, user_id } = req.body;

  try {
    let paramCount = 1;
    const params: (string | number | boolean | null)[] = [];
    const updateFields: string[] = [];

    if (text !== undefined) { updateFields.push(`text = $${paramCount++}`); params.push(text); }
    if (is_completed !== undefined) { updateFields.push(`is_completed = $${paramCount++}`); params.push(is_completed); }
    if (role !== undefined) { updateFields.push(`role = $${paramCount++}`); params.push(role); }
    if (user_id !== undefined) { updateFields.push(`user_id = $${paramCount++}`); params.push(user_id); }

    if (updateFields.length === 0) {
      return res.status(400).json({ message: 'No fields to update' });
    }

    params.push(id); // Add task ID for WHERE clause

    const updateQuery = `UPDATE Tasks SET ${updateFields.join(', ')} WHERE id = $${paramCount}`;

    const result: QueryResult = await pool.query(updateQuery, params);

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.status(200).json({ message: 'Task updated successfully' });
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ message: 'Server error updating task' });
  }
};

// Delete a task
export const deleteTask = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const result: QueryResult = await pool.query(
      'DELETE FROM Tasks WHERE id = $1',
      [id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ message: 'Server error deleting task' });
  }
};

// Reorder tasks
export const reorderTasks = async (req: Request, res: Response) => {
  const { taskIdsInOrder } = req.body; // Expecting an array of task IDs in their new order

  if (!Array.isArray(taskIdsInOrder) || taskIdsInOrder.length === 0) {
    return res
      .status(400)
      .json({ message: 'An array of task IDs in order is required' });
  }

  const client: PoolClient = await pool.connect(); // Get a client from the pool
  try {
    await client.query('BEGIN'); // Start transaction
    for (let i = 0; i < taskIdsInOrder.length; i++) {
      const taskId = taskIdsInOrder[i];
      await client.query('UPDATE Tasks SET "order" = $1 WHERE id = $2', [ // Double quotes for column name
        i,
        taskId,
      ]);
    }
    await client.query('COMMIT'); // Commit transaction
    res.status(200).json({ message: 'Tasks reordered successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error reordering tasks:', error);
    res.status(500).json({ message: 'Server error reordering tasks' });
  } finally {
    client.release();
  }
};
