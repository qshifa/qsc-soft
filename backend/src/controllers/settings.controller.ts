import { Request, Response } from 'express';
import pool from '../db';
import { QueryResult } from 'pg'; // Import QueryResult from pg

// --- General Settings (Key-Value Store) ---

// Get a specific setting by key
export const getSetting = async (req: Request, res: Response) => {
  const { key } = req.params;
  try {
    const rowsResult: QueryResult = await pool.query(
      'SELECT setting_value FROM Settings WHERE setting_key = $1',
      [key]
    );
    if (rowsResult.rows.length === 0) {
      return res.status(404).json({ message: 'Setting not found' });
    }
    res.status(200).json(rowsResult.rows[0].setting_value);
  } catch (error) {
    console.error(`Error fetching setting ${key}:`, error);
    res.status(500).json({ message: `Server error fetching setting ${key}` });
  }
};

// Update or create a setting by key
export const updateSetting = async (req: Request, res: Response) => {
  const { key } = req.params;
  const { value } = req.body; // Expecting the new setting value

  if (value === undefined) {
    return res.status(400).json({ message: 'Setting value is required' });
  }

  try {
    const result: QueryResult = await pool.query(
      `INSERT INTO Settings (setting_key, setting_value) VALUES ($1, $2)
       ON CONFLICT (setting_key) DO UPDATE SET setting_value = $3`, // PostgreSQL ON CONFLICT
      [key, JSON.stringify(value), JSON.stringify(value)]
    );
    res.status(200).json({ message: `Setting ${key} updated successfully` });
  } catch (error) {
    console.error(`Error updating setting ${key}:`, error);
    res.status(500).json({ message: `Server error updating setting ${key}` });
  }
};

// --- Data List Management ---
// These lists are assumed to be stored as JSON arrays within the 'Settings' table,
// e.g., setting_key = 'practitionerInstructions', setting_value = '["Instruction 1", "Instruction 2"]'

// Get a specific data list
export const getDataList = async (req: Request, res: Response) => {
  const { listName } = req.params; // e.g., 'practitionerInstructions', 'chiefComplaints', 'diagnoses'
  try {
    const rowsResult: QueryResult = await pool.query(
      'SELECT setting_value FROM Settings WHERE setting_key = $1',
      [listName]
    );
    if (rowsResult.rows.length === 0) {
      // If list doesn't exist, return an empty array
      return res.status(200).json([]);
    }
    res.status(200).json(rowsResult.rows[0].setting_value);
  } catch (error) {
    console.error(`Error fetching data list ${listName}:`, error);
    res
      .status(500)
      .json({ message: `Server error fetching data list ${listName}` });
  }
};

// Add an item to a data list
export const addItemToList = async (req: Request, res: Response) => {
  const { listName } = req.params;
  const { item } = req.body;

  if (!item) {
    return res.status(400).json({ message: 'Item to add is required' });
  }

  try {
    const rowsResult: QueryResult = await pool.query(
      'SELECT setting_value FROM Settings WHERE setting_key = $1',
      [listName]
    );

    let currentList: string[] = [];
    if (rowsResult.rows.length > 0 && rowsResult.rows[0].setting_value) {
      currentList = rowsResult.rows[0].setting_value;
    }

    if (currentList.includes(item)) {
      return res
        .status(409)
        .json({ message: 'Item already exists in the list' });
    }

    currentList.push(item);

    const result: QueryResult = await pool.query(
      `INSERT INTO Settings (setting_key, setting_value) VALUES ($1, $2)
       ON CONFLICT (setting_key) DO UPDATE SET setting_value = $3`, // PostgreSQL ON CONFLICT
      [listName, JSON.stringify(currentList), JSON.stringify(currentList)]
    );
    res
      .status(200)
      .json({
        message: `Item added to ${listName} successfully`,
        list: currentList,
      });
  } catch (error) {
    console.error(`Error adding item to list ${listName}:`, error);
    res
      .status(500)
      .json({ message: `Server error adding item to list ${listName}` });
  }
};

// Delete an item from a data list by index
export const deleteItemFromList = async (req: Request, res: Response) => {
  const { listName, itemIndex } = req.params;
  const index = parseInt(itemIndex, 10);

  if (isNaN(index) || index < 0) {
    return res.status(400).json({ message: 'Invalid item index provided. Must be a non-negative integer.' });
  }

  try {
    const rowsResult: QueryResult = await pool.query(
      'SELECT setting_value FROM Settings WHERE setting_key = $1',
      [listName]
    );

    if (rowsResult.rows.length === 0 || !rowsResult.rows[0].setting_value) {
      return res
        .status(404)
        .json({ message: 'Data list not found or is empty' });
    }

    let currentList: string[] = rowsResult.rows[0].setting_value;

    if (index < 0 || index >= currentList.length) {
      return res.status(400).json({ message: 'Index out of bounds' });
    }

    const deletedItem = currentList.splice(index, 1);

    const result: QueryResult = await pool.query(
      `UPDATE Settings SET setting_value = $1 WHERE setting_key = $2`,
      [JSON.stringify(currentList), listName]
    );
    res
      .status(200)
      .json({
        message: `Item "${deletedItem[0]}" deleted from ${listName} successfully`,
        list: currentList,
      });
  } catch (error) {
    console.error(`Error deleting item from list ${listName}:`, error);
    res
      .status(500)
      .json({ message: `Server error deleting item from list ${listName}` });
  }
};

import transporter from '../utils/email';

// --- Email/SMS Gateway Testing (Placeholders) ---

export const sendTestEmail = async (req: Request, res: Response) => {
  const { to, subject, body } = req.body;
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html: body,
    });
    res.status(200).json({ message: 'Test email sent successfully' });
  } catch (error) {
    console.error('Error sending test email:', error);
    res.status(500).json({ message: 'Server error sending test email' });
  }
};

export const sendTestSms = async (req: Request, res: Response) => {
  const { to, message } = req.body;
  // In a real application, integrate with an SMS gateway (e.g., Twilio, Nexmo)
  console.log(`Simulating sending test SMS to ${to} with message "${message}"`);
  res.status(200).json({ message: 'Test SMS simulated successfully' });
};

// --- Educational Content (Articles) ---

// Create a new article
export const createArticle = async (req: Request, res: Response) => {
  const { title, content, category, author_id } = req.body; // author_id should come from authenticated user

  if (!title || !content) {
    return res
      .status(400)
      .json({ message: 'Title and content are required for an article' });
  }

  try {
    const result: QueryResult = await pool.query(
      'INSERT INTO EducationalArticles (title, content, category, author_id) VALUES ($1, $2, $3, $4) RETURNING id', // RETURNING id for PostgreSQL
      [title, content, category, author_id]
    );
    res
      .status(201)
      .json({
        message: 'Article created successfully',
        articleId: result.rows[0].id, // Access the returned ID
      });
  } catch (error) {
    console.error('Error creating article:', error);
    res.status(500).json({ message: 'Server error creating article' });
  }
};

// Get all articles
export const getAllArticles = async (req: Request, res: Response) => {
  const { category } = req.query;
  let query =
    'SELECT EA.*, U.name AS author_name FROM EducationalArticles EA LEFT JOIN Users U ON EA.author_id = U.id WHERE 1=1';
  const params: string[] = [];
  let paramCount = 1;

  if (category) {
    query += ` AND category = $${paramCount++}`;
    params.push(category as string);
  }

  try {
    const rowsResult: QueryResult = await pool.query(query, params);
    res.status(200).json(rowsResult.rows);
  } catch (error) {
    console.error('Error fetching articles:', error);
    res.status(500).json({ message: 'Server error fetching articles' });
  }
};

// Get article by ID
export const getArticleById = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const rowsResult: QueryResult = await pool.query(
      'SELECT EA.*, U.name AS author_name FROM EducationalArticles EA LEFT JOIN Users U ON EA.author_id = U.id WHERE EA.id = $1',
      [id]
    );
    if (rowsResult.rows.length === 0) {
      return res.status(404).json({ message: 'Article not found' });
    }
    res.status(200).json(rowsResult.rows[0]);
  } catch (error) {
    console.error('Error fetching article by ID:', error);
    res.status(500).json({ message: 'Server error fetching article' });
  }
};

// Update an article
export const updateArticle = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, content, category } = req.body;

  try {
    const result: QueryResult = await pool.query(
      'UPDATE EducationalArticles SET title = $1, content = $2, category = $3 WHERE id = $4',
      [title, content, category, id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Article not found' });
    }
    res.status(200).json({ message: 'Article updated successfully' });
  } catch (error) {
    console.error('Error updating article:', error);
    res.status(500).json({ message: 'Server error updating article' });
  }
};

// Delete an article
export const deleteArticle = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const result: QueryResult = await pool.query(
      'DELETE FROM EducationalArticles WHERE id = $1',
      [id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Article not found' });
    }
    res.status(200).json({ message: 'Article deleted successfully' });
  } catch (error) {
    console.error('Error deleting article:', error);
    res.status(500).json({ message: 'Server error deleting article' });
  }
};
