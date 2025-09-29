import pool from './db';
import fs from 'fs/promises';
import path from 'path';
import { PoolClient } from 'pg'; // Import PoolClient for typing

export default async function migrate() {
  let client: PoolClient | null = null; // Initialize client outside try block
  try {
    client = await pool.connect(); // Get a client from the pool
    await client.query('BEGIN'); // Start transaction

    // Create migrations table if it doesn't exist
    await client.query(`
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Get all migration files, excluding the reset script
    const sqlDir = path.join(__dirname, '..', 'sql'); // Still reading from original sql directory
    const files = await fs.readdir(sqlDir);
    const sqlFiles = files.filter((file) => file.endsWith('.sql') && file !== '000_reset_database.sql').sort();

    // Get already run migrations
    const result = await client.query('SELECT name FROM migrations');
    const runMigrationNames = result.rows.map((row) => row.name);
    console.log('SQL Files to consider:', sqlFiles);
    console.log('Already run migrations:', runMigrationNames);

    // Run new migrations
    for (const file of sqlFiles) {
      if (!runMigrationNames.includes(file)) {
        console.log(`Attempting to execute new migration: ${file}`);
        const filePath = path.join(sqlDir, file);
        let sql = await fs.readFile(filePath, 'utf-8');

        // --- PostgreSQL specific transformations ---
        sql = sql.replace(/`([^`]+)`/g, '"$1"'); // Replace backticks with double quotes
        sql = sql.replace(/INT AUTO_INCREMENT PRIMARY KEY/g, 'SERIAL PRIMARY KEY');
        sql = sql.replace(/ENUM\(([^)]*)\)/g, 'VARCHAR(255)'); // Replace ENUM with VARCHAR
        sql = sql.replace(/ON UPDATE CURRENT_TIMESTAMP/g, ''); // Remove MySQL specific ON UPDATE

        const statements = sql.split(';').filter((s) => s.trim().length > 0);
        for (const statement of statements) {
          await client.query(statement);
        }
        await client.query('INSERT INTO migrations (name) VALUES ($1)', [
          file,
        ]);
        console.log(`Executed ${file}`);
      }
    }

    await client.query('COMMIT'); // Commit transaction
    console.log('Database migration completed successfully.');
  } catch (error) {
    if (client) {
      await client.query('ROLLBACK'); // Rollback transaction on error
    }
    console.error('Database migration failed:', error);
    process.exit(1);
  } finally {
    if (client) {
      client.release(); // Release the client back to the pool
    }
  }
}
