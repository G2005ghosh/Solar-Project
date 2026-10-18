export class WhatsappService {
  async sendDocument(phone: string, documentUrl: string, caption: string) {
    console.log(`[WhatsApp API] Sent document ${documentUrl} to ${phone} (${caption})`);
    return { success: true, messageId: `wa_${Date.now()}` };
  }
}
export const whatsappService = new WhatsappService();
