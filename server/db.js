const { Pool } = require('pg');
require('dotenv').config();

// Create a connection pool to PostgreSQL database
// A pool allows multiple database connections to be reused efficiently
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'taskboard',
  password: process.env.DB_PASSWORD || 'postgres',
  port: process.env.DB_PORT || 5432,
});

// Log when successfully connected
pool.on('connect', () => {
  console.log('Connected to PostgreSQL database');
});

// Log any connection errors
pool.on('error', (err) => {
  console.error('Database connection error:', err);
});

// Export the pool so other files can use it to query the database
module.exports = pool;
