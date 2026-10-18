import { query } from '../config/db';

export class QuotationService {
  async getQuotations() {
    try {
      const res = await query('SELECT * FROM quotations ORDER BY created_at DESC');
      return res.rows;
    } catch {
      return [];
    }
  }

  async createQuotation(data: { customerName: string; systemKw: number; price: number }) {
    const id = `QUO-${Date.now().toString().slice(-5)}`;
    try {
      const res = await query(
        `INSERT INTO quotations (id, customer_name, system_kw, total_amount, status, created_at)
         VALUES ($1, $2, $3, $4, 'Draft Proposal', NOW()) RETURNING *`,
        [id, data.customerName, data.systemKw, data.price]
      );
      return res.rows[0];
    } catch {
      return { id, ...data, status: 'Draft Proposal' };
    }
  }
}
export const quotationService = new QuotationService();
