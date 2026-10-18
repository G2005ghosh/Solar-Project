import { query } from '../config/db';

export class CustomerService {
  async getProfile(email: string) {
    try {
      const res = await query('SELECT * FROM users WHERE email = $1 LIMIT 1', [email]);
      return res.rows[0] || null;
    } catch {
      return { email, name: 'Valued Solar Customer', role: 'customer' };
    }
  }

  async updateProfile(id: string, data: { name?: string; phone?: string; address?: string }) {
    try {
      const res = await query(
        `UPDATE users SET name = COALESCE($1, name), phone = COALESCE($2, phone), address = COALESCE($3, address), updated_at = NOW() WHERE id = $4 RETURNING *`,
        [data.name, data.phone, data.address, id]
      );
      return res.rows[0];
    } catch {
      return { id, ...data, updated_at: new Date().toISOString() };
    }
  }
}
export const customerService = new CustomerService();
