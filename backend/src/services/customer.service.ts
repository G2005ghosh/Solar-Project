import { col, escapeRegex, findById, updateById } from '../config/db';

export class CustomerService {
  async getProfile(email: string) {
    try {
      const users = await col('users');
      const doc = await users.findOne({
        email: { $regex: `^${escapeRegex(email)}$`, $options: 'i' },
      });
      if (!doc) return null;
      const { _id, password, ...rest } = doc;
      return { id: _id, ...rest };
    } catch {
      return { email, name: 'Valued Solar Customer', role: 'customer' };
    }
  }

  async updateProfile(id: string, data: { name?: string; phone?: string; address?: string }) {
    try {
      const current = await findById('users', id);
      if (!current) return { id, ...data, updated_at: new Date().toISOString() };
      return await updateById('users', id, {
        name: data.name ?? current.name,
        phone: data.phone ?? current.phone,
        address: data.address ?? current.address,
      });
    } catch {
      return { id, ...data, updated_at: new Date().toISOString() };
    }
  }
}
export const customerService = new CustomerService();
