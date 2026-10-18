import { Router, Request, Response } from 'express';

const router = Router();

router.post('/', (req: Request, res: Response) => {
  const { name, email, phone, message } = req.body;
  console.log(`[Contact Form Received] From: ${name} (${email}, ${phone}): ${message}`);
  res.status(200).json({
    success: true,
    message: 'Your inquiry has been submitted. Our solar specialist will reach out within 2 business hours.'
  });
});

export default router;
