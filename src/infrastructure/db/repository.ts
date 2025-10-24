import { pool } from './client';

export interface ClinicalImpressionRow {
  id: string;
  patient_id: string;
  session_id: string;
  data: any;
  created_at: string;
}

export class SummaryRepository {
  async save(row: ClinicalImpressionRow) {
    await pool.query(
      'INSERT INTO clinical_impressions (id, patient_id, session_id, data) VALUES ($1,$2,$3,$4)',
      [row.id, row.patient_id, row.session_id, row.data]
    );
  }

  async findById(id: string): Promise<ClinicalImpressionRow | null> {
    const res = await pool.query('SELECT * FROM clinical_impressions WHERE id = $1', [id]);
    return res.rows[0] || null;
  }
}
