export class SmsService {
  async sendSms(phone: string, text: string) {
    console.log(`[SMS Gateway] Sent to ${phone}: ${text}`);
    return { success: true, timestamp: new Date().toISOString() };
  }
}
export const smsService = new SmsService();
