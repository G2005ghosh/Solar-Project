import { randomUUID } from 'crypto';
import { insertDoc } from '../config/db';

export class LeadService {
  async captureLead(data: { name: string; phone: string; email?: string; city?: string; monthlyBill?: number }) {
    try {
      return await insertDoc('leads', randomUUID(), {
        name: data.name,
        phone: data.phone,
        email: data.email || null,
        city: data.city || 'Austin',
        monthly_bill: data.monthlyBill || 6500,
        source: 'Website Calculator',
        status: 'New Lead',
      });
    } catch {
      return { id: `LED-${Date.now()}`, ...data, status: 'New Lead', createdAt: new Date().toISOString() };
    }
  }
}
export const leadService = new LeadService();
