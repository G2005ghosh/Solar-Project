import { findMany, insertDoc } from '../config/db';

export class SurveyService {
  async getSurveys() {
    try {
      return await findMany('surveys', {}, { sort: { created_at: -1 } });
    } catch {
      return [];
    }
  }

  async bookSurvey(data: { name: string; email: string; phone?: string; address: string; date?: string; time?: string }) {
    const id = `SRV-${Date.now().toString().slice(-4)}`;
    try {
      return await insertDoc('surveys', id, {
        customer_name: data.name,
        email: data.email,
        phone: data.phone || null,
        address: data.address,
        scheduled_date: data.date || null,
        scheduled_time: data.time || null,
        status: 'Scheduled',
      });
    } catch {
      return { id, ...data, status: 'Scheduled', createdAt: new Date().toISOString() };
    }
  }
}
export const surveyService = new SurveyService();
