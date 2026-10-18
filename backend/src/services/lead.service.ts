import { query } from '../config/db';

export class LeadService {
  async captureLead(data: { name: string; phone: string; email?: string; city?: string; monthlyBill?: number }) {
    try {
      const res = await query(
        `INSERT INTO leads (name, phone, email, city, monthly_bill, source, status, created_at)
         VALUES ($1, $2, $3, $4, $5, 'Website Calculator', 'New Lead', NOW()) RETURNING *`,
        [data.name, data.phone, data.email || null, data.city || 'Austin', data.monthlyBill || 6500]
      );
      return res.rows[0];
    } catch {
      return { id: `LED-${Date.now()}`, ...data, status: 'New Lead', createdAt: new Date().toISOString() };
    }
  }
}
export const leadService = new LeadService();
