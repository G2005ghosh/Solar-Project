import { Router, Request, Response } from 'express';

const router = Router();

// POST /api/webhooks/razorpay - Ingest Razorpay payment lifecycle events
router.post('/razorpay', async (req: Request, res: Response) => {
  const event = req.body;
  console.log(`[Webhook Razorpay]: Received event ${event?.event || 'payment.captured'}`);

  res.status(200).json({ received: true });
});

// POST /api/webhooks/inverter - Ingest real-time inverter MQTT/HTTP push events
router.post('/inverter', async (req: Request, res: Response) => {
  const data = req.body;
  console.log(`[Webhook Inverter]: Telemetry ping received for serial ${data?.serial || 'unknown'}`);

  res.status(200).json({ received: true });
});

export default router;
