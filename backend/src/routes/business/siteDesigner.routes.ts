import { Router, Request, Response } from 'express';
import { siteDesignerService } from '../../services/siteDesigner.service';

const router = Router();

router.post('/calculate-shadow', (req: Request, res: Response) => {
  const { obstacle, sunAltitude } = req.body;
  const analysis = siteDesignerService.computeObstacleShadow(obstacle || { heightMeters: 2.5, type: 'water_tank' }, sunAltitude || 45);
  res.json(analysis);
});

export default router;
