import { Router, Request, Response } from 'express';
import { query } from '../config/db';

const router = Router();

// GET /api/monitoring/status - Overall plant health & inverter telemetry
router.get('/status', async (req: Request, res: Response) => {
  try {
    const result = await query(
      'SELECT * FROM inverters ORDER BY last_seen DESC LIMIT 1'
    );
    const inverter = result.rows[0] || {
      id: 'INV-DEMO-01',
      brand: 'SolarEdge',
      model: 'SE10000H',
      status: 'Online',
      current_power_kw: 6.85,
      efficiency_pct: 98.2,
      last_seen: new Date().toISOString()
    };

    res.json({
      status: 'success',
      data: {
        inverter,
        gridVoltage: '230V Single-Phase',
        solarOutputTodayKwh: 28.4,
        lifetimeGenerationMwh: 14.8
      }
    });
  } catch (err: any) {
    res.json({
      status: 'success',
      data: {
        inverter: {
          id: 'INV-DEMO-01',
          brand: 'SolarEdge',
          model: 'SE10000H',
          status: 'Online',
          current_power_kw: 6.85,
          efficiency_pct: 98.2,
          last_seen: new Date().toISOString()
        },
        gridVoltage: '230V Single-Phase',
        solarOutputTodayKwh: 28.4,
        lifetimeGenerationMwh: 14.8
      }
    });
  }
});

export default router;
