import { Request, Response } from 'express';
import pool from '../db';
import { QueryResult } from 'pg'; // Import QueryResult from pg

// Get all inventory items
export const getAllInventoryItems = async (req: Request, res: Response) => {
  try {
    const result: QueryResult = await pool.query('SELECT * FROM inventory_items ORDER BY name ASC');
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Error fetching inventory items:', error);
    res.status(500).json({ message: 'Server error fetching inventory items' });
  }
};

// Create a new inventory item
export const createInventoryItem = async (req: Request, res: Response) => {
    const { name, quantity, reorder_level } = req.body;
    if (!name || quantity === undefined) {
        return res.status(400).json({ message: 'Item name and quantity are required' });
    }
    try {
        const result: QueryResult = await pool.query(
            'INSERT INTO inventory_items (name, quantity, reorder_level) VALUES ($1, $2, $3) RETURNING id', // RETURNING id for PostgreSQL
            [name, quantity, reorder_level]
        );
        res.status(201).json({ message: 'Inventory item created successfully', id: result.rows[0].id }); // Access the returned ID
    } catch (error) {
        console.error('Error creating inventory item:', error);
        res.status(500).json({ message: 'Server error creating inventory item' });
    }
};

// Update an inventory item
export const updateInventoryItem = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { name, quantity, reorder_level } = req.body;
    if (!name || quantity === undefined) {
        return res.status(400).json({ message: 'Item name and quantity are required' });
    }
    try {
        const result: QueryResult = await pool.query(
            'UPDATE inventory_items SET name = $1, quantity = $2, reorder_level = $3 WHERE id = $4',
            [name, quantity, reorder_level, id]
        );
        if (result.rowCount === 0) {
            return res.status(404).json({ message: 'Inventory item not found' });
        }
        res.status(200).json({ message: 'Inventory item updated successfully' });
    } catch (error) {
        console.error('Error updating inventory item:', error);
        res.status(500).json({ message: 'Server error updating inventory item' });
    }
};

// Delete an inventory item
export const deleteInventoryItem = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const result: QueryResult = await pool.query('DELETE FROM inventory_items WHERE id = $1', [id]);
        if (result.rowCount === 0) {
            return res.status(404).json({ message: 'Inventory item not found' });
        }
        res.status(200).json({ message: 'Inventory item deleted successfully' });
    } catch (error) {
        console.error('Error deleting inventory item:', error);
        res.status(500).json({ message: 'Server error deleting inventory item' });
    }
};
