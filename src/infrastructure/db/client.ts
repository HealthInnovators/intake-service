import { Pool } from 'pg';

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10
});

export async function migrate() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS clinical_impressions (
      id UUID PRIMARY KEY,
      patient_id TEXT NOT NULL,
      session_id UUID NOT NULL,
      data JSONB NOT NULL,
      created_at TIMESTAMPTZ DEFAULT now()
    );
  `);
}
