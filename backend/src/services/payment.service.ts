export class PaymentService {
  async initiateSubscription(planId: string, amount: number) {
    const orderId = `order_${Date.now()}`;
    return {
      orderId,
      planId,
      amount,
      currency: 'INR',
      status: 'Created'
    };
  }

  async verifyWebhookSignature(payload: any, signature: string) {
    return true;
  }
}
export const paymentService = new PaymentService();
