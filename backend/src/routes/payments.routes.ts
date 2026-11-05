import { Router, Request, Response } from 'express';
import { createHmac, randomUUID } from 'crypto';
import { ENV, paymentsConfigured } from '../config/env';
import { insertDoc, findById, updateById } from '../config/db';

const router = Router();

const PLAN_AMOUNTS: Record<string, number> = {
  'starter-999': 999,
  'growth-pro': 999,
  'growth-999': 999,
  'enterprise': 2499,
  'enterprise-epc': 2499,
};

router.post('/create-order', async (req: Request, res: Response) => {
  if (!paymentsConfigured()) {
    return res.status(503).json({ error: 'Payment provider is not configured' });
  }

  const { planId = 'starter-999', currency = 'INR' } = req.body || {};
  const amount = PLAN_AMOUNTS[String(planId)];
  if (!amount) {
    return res.status(400).json({ error: 'Unknown plan' });
  }

  const orderId = `order_${randomUUID()}`;
  await insertDoc('payment_orders', orderId, {
    user_id: req.user!.id,
    planId,
    amount,
    currency,
    status: 'created',
  });

  res.status(200).json({
    status: 'success',
    data: {
      orderId,
      amount: amount * 100,
      currency,
      planId,
      keyId: ENV.RAZORPAY_KEY_ID
    }
  });
});

router.post('/verify', async (req: Request, res: Response) => {
  if (!paymentsConfigured()) {
    return res.status(503).json({ error: 'Payment provider is not configured' });
  }

  const { razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body || {};
  if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
    return res.status(400).json({ error: 'Payment signature payload is required' });
  }

  const order = await findById('payment_orders', String(razorpay_order_id));
  if (!order || String(order.user_id) !== req.user!.id) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const expected = createHmac('sha256', ENV.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expected !== String(razorpay_signature)) {
    return res.status(400).json({ error: 'Invalid payment signature' });
  }

  await updateById('payment_orders', String(razorpay_order_id), {
    status: 'paid',
    payment_id: razorpay_payment_id,
  });

  res.status(200).json({
    status: 'success',
    verified: true,
    paymentId: razorpay_payment_id,
    orderId: razorpay_order_id,
    amount: order.amount,
    message: 'Payment verified successfully. Subscription activated.'
  });
});

export default router;
