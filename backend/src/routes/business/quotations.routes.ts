import { Router, Request, Response } from 'express';
import { quotationService } from '../../services/quotation.service';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  const quotations = await quotationService.getQuotations();
  res.json(quotations);
});

router.post('/', async (req: Request, res: Response) => {
  const result = await quotationService.createQuotation(req.body);
  res.status(201).json(result);
});

export default router;
