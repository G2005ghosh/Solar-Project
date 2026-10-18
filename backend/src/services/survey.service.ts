import { query } from '../config/db';

export class SurveyService {
  async getSurveys() {
    try {
      const res = await query('SELECT * FROM surveys ORDER BY created_at DESC');
      return res.rows;
    } catch {
      return [];
    }
  }

  async bookSurvey(data: { name: string; email: string; phone?: string; address: string; date?: string; time?: string }) {
    const id = `SRV-${Date.now().toString().slice(-4)}`;
    try {
      const res = await query(
        `INSERT INTO surveys (id, customer_name, email, phone, address, scheduled_date, scheduled_time, status, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'Scheduled', NOW()) RETURNING *`,
        [id, data.name, data.email, data.phone || null, data.address, data.date || null, data.time || null]
      );
      return res.rows[0];
    } catch {
      return { id, ...data, status: 'Scheduled', createdAt: new Date().toISOString() };
    }
  }
}
export const surveyService = new SurveyService();
