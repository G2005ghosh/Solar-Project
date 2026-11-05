import { Router, Request, Response } from 'express';
import { createHmac, timingSafeEqual } from 'crypto';
import { ENV } from '../config/env';

const router = Router();

function signaturesMatch(expected: string, provided: string): boolean {
  const a = Buffer.from(expected);
  const b = Buffer.from(provided);
  return a.length === b.length && timingSafeEqual(a, b);
}

router.post('/razorpay', async (req: Request, res: Response) => {
  if (!ENV.RAZORPAY_WEBHOOK_SECRET) {
    return res.status(503).json({ error: 'Webhook secret is not configured' });
  }

  const signature = req.header('x-razorpay-signature') || '';
  const raw = (req as Request & { rawBody?: Buffer }).rawBody;
  const payload = raw ? raw.toString('utf8') : JSON.stringify(req.body || {});
  const expected = createHmac('sha256', ENV.RAZORPAY_WEBHOOK_SECRET).update(payload).digest('hex');

  if (!signature || !signaturesMatch(expected, signature)) {
    return res.status(400).json({ error: 'Invalid webhook signature' });
  }

  res.status(200).json({ received: true });
});

router.post('/inverter', async (req: Request, res: Response) => {
  if (!ENV.INVERTER_WEBHOOK_SECRET) {
    return res.status(503).json({ error: 'Webhook secret is not configured' });
  }

  const provided = req.header('x-webhook-secret') || '';
  if (!provided || !signaturesMatch(ENV.INVERTER_WEBHOOK_SECRET, provided)) {
    return res.status(401).json({ error: 'Invalid webhook secret' });
  }

  res.status(200).json({ received: true });
});

export default router;
