import 'dotenv/config';
import { pool } from './index.js';

const sql = `
DO $$ BEGIN
  ALTER TABLE products ADD COLUMN category VARCHAR(100) DEFAULT 'Boshqa';
EXCEPTION WHEN duplicate_column THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE products ADD COLUMN stock INTEGER DEFAULT 0;
EXCEPTION WHEN duplicate_column THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE products ADD COLUMN images JSONB DEFAULT '[]';
EXCEPTION WHEN duplicate_column THEN NULL; END $$;
`;

async function migrate() {
  try {
    await pool.query(sql);
    console.log('Migration v2 (category, stock) completed');
  } catch (err) {
    console.error('Migration error:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrate();
