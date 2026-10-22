import { Router } from 'express';
import { 
  getTelemetry, 
  pairInverter, 
  disconnectInverter, 
  getDailyGeneration,
  recordDailyGeneration
} from '../../controllers/monitoring.controller';

const router = Router();

router.get('/telemetry', getTelemetry);
router.post('/pair', pairInverter);
router.post('/disconnect', disconnectInverter);
router.get('/daily-generation', getDailyGeneration);
router.post('/daily-generation', recordDailyGeneration);

export default router;
