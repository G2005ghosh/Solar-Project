export class EmailService {
  async sendSurveyConfirmation(to: string, details: { name: string; date: string; time: string; address: string }) {
    console.log(`[Email] Survey confirmation sent to ${to} for visit on ${details.date} at ${details.time}`);
    return { success: true, messageId: `msg_${Date.now()}` };
  }

  async sendInvoice(to: string, invoiceId: string, amount: number) {
    console.log(`[Email] Invoice ${invoiceId} for ₹${amount} sent to ${to}`);
    return { success: true };
  }
}
export const emailService = new EmailService();
