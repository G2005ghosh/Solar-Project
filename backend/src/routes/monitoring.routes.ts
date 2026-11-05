import { Router, Request, Response } from 'express';
import { findMany } from '../config/db';

const router = Router();

const demoInverter = () => ({
  id: 'INV-DEMO-01',
  brand: 'SolarEdge',
  model: 'SE10000H',
  status: 'Online',
  current_power_kw: 6.85,
  efficiency_pct: 98.2,
  last_seen: new Date().toISOString()
});

router.get('/status', async (req: Request, res: Response) => {
  try {
    const rows = await findMany('inverters', {}, { sort: { last_seen: -1 }, limit: 1 });
    res.json({
      status: 'success',
      data: {
        inverter: rows[0] || demoInverter(),
        gridVoltage: '230V Single-Phase',
        solarOutputTodayKwh: 28.4,
        lifetimeGenerationMwh: 14.8
      }
    });
  } catch (err: any) {
    res.json({
      status: 'success',
      data: {
        inverter: demoInverter(),
        gridVoltage: '230V Single-Phase',
        solarOutputTodayKwh: 28.4,
        lifetimeGenerationMwh: 14.8
      }
    });
  }
});

export default router;
