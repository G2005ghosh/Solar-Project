import { Router, Request, Response } from 'express';
import { bomService } from '../../services/bom.service';

const router = Router();

router.get('/:kwp', (req: Request, res: Response) => {
  const kwpParam = Array.isArray(req.params.kwp) ? req.params.kwp[0] : req.params.kwp;
  const kwp = parseFloat(kwpParam || '5');
  const bom = bomService.generateBOM(kwp);
  res.json({ kwp, ...bom });
});

export default router;
