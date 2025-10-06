import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// Validate essential environment variables
const DB_HOST = process.env.DB_HOST;
const DB_USER = process.env.DB_USER;
const DB_PASSWORD = process.env.DB_PASSWORD;
const DB_NAME = process.env.DB_NAME;
const DB_PORT = process.env.DB_PORT;
const DB_SSL = process.env.DB_SSL === 'true'; // Convert to boolean

const isTestEnv = process.env.NODE_ENV === 'test';
if (!isTestEnv) {
  if (!DB_HOST || !DB_USER || typeof DB_PASSWORD === 'undefined' || !DB_NAME) {
    console.error(
      'Error: Missing one or more essential database environment variables (DB_HOST, DB_USER, DB_PASSWORD, DB_NAME).'
    );
    process.exit(1); // Exit the process if critical variables are missing
  }
}

const parsedDbPort = DB_PORT ? parseInt(DB_PORT, 10) : 5432; // Default PostgreSQL port
if (isNaN(parsedDbPort)) {
  console.error(
    `Error: Invalid DB_PORT value "${DB_PORT}". Using default port 5432.`
  );
  // Optionally, you could exit here as well if an invalid port is critical
  // process.exit(1);
}

const pool = new Pool({
  host: DB_HOST,
  port: parsedDbPort,
  user: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  ssl: DB_SSL ? { rejectUnauthorized: false } : false, // For local development, rejectUnauthorized can be false
  // connectionTimeoutMillis: 10000, // How long to wait for a connection to be established (in ms)
  // idleTimeoutMillis: 30000, // How long a client is allowed to remain idle in the pool before being closed
  max: parseInt(process.env.DB_CONNECTION_LIMIT || '10', 10), // Max number of connections in the pool
});

// Test the database connection when the application starts (skip in tests)
if (!isTestEnv) {
  pool
    .connect()
    .then((client: import('pg').PoolClient) => {
      console.log('Successfully connected to the database.');
      client.release(); // Release the client back to the pool
    })
    .catch((err: Error) => {
      console.error('Failed to connect to the database:', err.message);
      process.exit(1); // Exit if initial connection fails
    });
}

export default pool;
