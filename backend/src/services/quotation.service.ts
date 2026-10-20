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

  async createQuotation(data: { customerName?: string; title?: string; systemKw?: number; price?: number; grossPrice?: number; subsidy?: number; netPayable?: number }) {
    const id = `QTN-2026-${Date.now().toString().slice(-4)}`;
    try {
      const title = data.title || (data.customerName ? `Solar System for ${data.customerName}` : 'Turnkey Rooftop Solar 6.5 kWp');
      const gross = data.price || data.grossPrice || 345000;
      const sub = data.subsidy || 78000;
      const net = data.netPayable || (gross - sub);

      const res = await query(
        `INSERT INTO quotations (id, title, gross_price, subsidy, net_payable, status, created_at)
         VALUES ($1, $2, $3, $4, $5, 'SENT', NOW()) RETURNING *`,
        [id, title, gross, sub, net]
      );
      return res.rows[0];
    } catch (err: any) {
      console.warn('DB create quotation fallback:', err.message);
      return { id, ...data, status: 'SENT' };
    }
  }
}
export const quotationService = new QuotationService();
