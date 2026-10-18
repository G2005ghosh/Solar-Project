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

  async createTicket(data: { customerName: string; issue: string; priority: string }) {
    const id = `TCK-${Date.now().toString().slice(-4)}`;
    try {
      const res = await query(
        `INSERT INTO service_tickets (id, customer_name, issue, priority, status, created_at)
         VALUES ($1, $2, $3, $4, 'Open', NOW()) RETURNING *`,
        [id, data.customerName, data.issue, data.priority]
      );
      return res.rows[0];
    } catch {
      return { id, ...data, status: 'Open' };
    }
  }
}
export const serviceRequestService = new ServiceRequestService();
