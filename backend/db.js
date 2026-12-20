import pg from "pg";
import dotenv from "dotenv";
dotenv.config();

const { Pool } = pg;
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

export async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS pwa_table (
      id SERIAL PRIMARY KEY,
      title VARCHAR(150) NOT NULL,
      description TEXT,
      category VARCHAR(80),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const result = await pool.query("SELECT COUNT(*)::int AS count FROM pwa_table");
  if (result.rows[0].count === 0) {
    await pool.query(`
      INSERT INTO pwa_table (title, description, category) VALUES
      ('Welcome to PWA Demo', 'This information is loaded from NeonDB.', 'General'),
      ('Android Support', 'Test this application using Chrome on Android.', 'Mobile'),
      ('iPhone Support', 'Test this application using Safari on iPhone.', 'Mobile'),
      ('Admin Dashboard', 'Manage these records from your desktop browser.', 'Administration')
    `);
  }
}