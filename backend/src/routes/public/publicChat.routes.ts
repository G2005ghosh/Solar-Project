import { Router, Request, Response } from 'express';

const router = Router();

router.post('/message', (req: Request, res: Response) => {
  const { message = '' } = req.body;
  let reply = 'ApnaSolar systems generate clean power with 25-year performance warranties. Would you like to schedule a free site survey?';

  if (message.toLowerCase().includes('subsidy')) {
    reply = 'Under PM Surya Ghar Muft Bijli Yojana, residential rooftop systems receive up to ₹78,000 direct central DBT subsidy into your bank account!';
  } else if (message.toLowerCase().includes('cost') || message.toLowerCase().includes('price')) {
    reply = 'Typical rooftop systems cost ~₹52,000 per kWp before subsidy, with full payback achieved within 3 to 4 years.';
  }

  res.json({
    reply,
    sender: 'ApnaSolar AI Assistant',
    timestamp: new Date().toISOString()
  });
});

export default router;
