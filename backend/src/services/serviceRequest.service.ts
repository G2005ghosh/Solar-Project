import { query } from '../config/db';

export class ServiceRequestService {
  async getTickets() {
    try {
      const res = await query('SELECT * FROM service_tickets ORDER BY created_at DESC');
      return res.rows;
    } catch {
      return [];
    }
  }

  async createTicket(data: { customerName?: string; title?: string; issue?: string; category?: string; priority?: string; description?: string }) {
    const id = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
    const title = data.title || data.issue || 'Service Inspection';
    const category = data.category || 'Maintenance';
    const priority = data.priority || 'Medium';
    const desc = data.description || data.issue || 'Customer submitted request';
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

    try {
      const res = await query(
        `INSERT INTO service_tickets (id, title, category, priority, status, description, date_str, created_at)
         VALUES ($1, $2, $3, $4, 'Open', $5, $6, NOW()) RETURNING *`,
        [id, title, category, priority, desc, dateStr]
      );
      return res.rows[0];
    } catch (err: any) {
      console.warn('DB createTicket fallback:', err.message);
      return { id, title, category, priority, status: 'Open', description: desc, date_str: dateStr };
    }
  }
}
export const serviceRequestService = new ServiceRequestService();
