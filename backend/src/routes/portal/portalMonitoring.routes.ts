import { Router } from 'express';
import { 
  getTelemetry, 
  pairInverter, 
  disconnectInverter, 
  getDailyGeneration 
} from '../../controllers/monitoring.controller';

const router = Router();

router.get('/telemetry', getTelemetry);
router.post('/pair', pairInverter);
router.post('/disconnect', disconnectInverter);
router.get('/daily-generation', getDailyGeneration);

export default router;
