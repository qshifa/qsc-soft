import { Request, Response } from 'express';
import pool from '../db';
import { QueryResult } from 'pg'; // Import QueryResult from pg

function computeStatus(quantity: number, reorderLevel: number): 'In Stock' | 'Low Stock' | 'Out of Stock' {
  if (quantity <= 0) return 'Out of Stock';
  if (quantity <= reorderLevel) return 'Low Stock';
  return 'In Stock';
}

// Get all inventory items
export const getAllInventoryItems = async (req: Request, res: Response) => {
  try {
    const result: QueryResult = await pool.query('SELECT id, name, quantity, reorder_level FROM inventory_items ORDER BY name ASC');
    const items = result.rows.map((row: any) => ({
      id: row.id,
      name: row.name,
      stock: Number(row.quantity) || 0,
      lowStockThreshold: Number(row.reorder_level) || 0,
      status: computeStatus(Number(row.quantity) || 0, Number(row.reorder_level) || 0),
    }));
    res.status(200).json(items);
  } catch (error) {
    console.error('Error fetching inventory items:', error);
    res.status(500).json({ message: 'Server error fetching inventory items' });
  }
};

// Create a new inventory item
export const createInventoryItem = async (req: Request, res: Response) => {
  const { name, quantity, reorder_level, stock, lowStockThreshold } = req.body;
  const qty = quantity ?? stock;
  const reorder = reorder_level ?? lowStockThreshold ?? 0;
  if (!name || qty === undefined) {
    return res.status(400).json({ message: 'Item name and quantity/stock are required' });
  }
  try {
    const result: QueryResult = await pool.query(
      'INSERT INTO inventory_items (name, quantity, reorder_level) VALUES ($1, $2, $3) RETURNING id, name, quantity, reorder_level',
      [name, qty, reorder]
    );
    const row = result.rows[0];
    const response = {
      id: row.id,
      name: row.name,
      stock: Number(row.quantity) || 0,
      lowStockThreshold: Number(row.reorder_level) || 0,
      status: computeStatus(Number(row.quantity) || 0, Number(row.reorder_level) || 0),
    };
    res.status(201).json(response);
  } catch (error) {
    console.error('Error creating inventory item:', error);
    res.status(500).json({ message: 'Server error creating inventory item' });
  }
};

// Update an inventory item
export const updateInventoryItem = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, quantity, reorder_level, stock, lowStockThreshold } = req.body;
  const qty = quantity ?? stock;
  const reorder = reorder_level ?? lowStockThreshold ?? 0;
  if (!name || qty === undefined) {
    return res.status(400).json({ message: 'Item name and quantity/stock are required' });
  }
  try {
    const result: QueryResult = await pool.query(
      'UPDATE inventory_items SET name = $1, quantity = $2, reorder_level = $3 WHERE id = $4 RETURNING id, name, quantity, reorder_level',
      [name, qty, reorder, id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }
    const row = result.rows[0];
    const response = {
      id: row.id,
      name: row.name,
      stock: Number(row.quantity) || 0,
      lowStockThreshold: Number(row.reorder_level) || 0,
      status: computeStatus(Number(row.quantity) || 0, Number(row.reorder_level) || 0),
    };
    res.status(200).json(response);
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
