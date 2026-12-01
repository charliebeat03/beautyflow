import dotenv from 'dotenv';
import pool from '../backend/src/db/index';

dotenv.config();

async function run() {
  try {
    console.log('Cleaning refresh_tokens table (deleting all rows)...');
    const res = await pool.query('DELETE FROM refresh_tokens');
    console.log(`Deleted ${res.rowCount} rows from refresh_tokens`);
  } catch (err) {
    console.error('Cleanup failed:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

run();
