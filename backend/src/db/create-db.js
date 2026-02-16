import 'dotenv/config';
import pg from 'pg';

const { Client } = pg;

async function createDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error('DATABASE_URL .env da yo\'q');
    process.exit(1);
  }

  // postgres bazasiga ulanish (uskunaga emas)
  const baseUrl = url.replace(/\/[^/]+$/, '/postgres');
  const client = new Client({ connectionString: baseUrl });

  try {
    await client.connect();
    const dbName = url.split('/').pop().split('?')[0];
    const { rows } = await client.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [dbName]
    );
    if (rows.length === 0) {
      await client.query(`CREATE DATABASE "${dbName}"`);
      console.log(`Baza yaratildi: ${dbName}`);
    } else {
      console.log(`Baza mavjud: ${dbName}`);
    }
  } catch (err) {
    console.error('Xato:', err.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

createDb();
