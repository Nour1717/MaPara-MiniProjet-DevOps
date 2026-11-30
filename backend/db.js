const { Pool } = require('pg');

function createPool() {
  return new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'tp1user',
    password: process.env.DB_PASSWORD || 'tp1pass',
    database: process.env.DB_NAME || 'tp1db',
    connectionTimeoutMillis: 2000,
  });
}

// Création / mise à jour automatique de la table
async function initDb(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      description TEXT,
      price NUMERIC(10,2) NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW()
    )`);
  await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS category VARCHAR(50) DEFAULT 'Autre'`);
  await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS brand VARCHAR(50) DEFAULT ''`);
  await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT DEFAULT ''`);
  await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS old_price NUMERIC(10,2)`);
}

module.exports = { createPool, initDb };
