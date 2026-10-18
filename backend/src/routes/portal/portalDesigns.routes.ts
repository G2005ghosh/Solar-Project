import { Router, Request, Response } from 'express';
import { query } from '../../config/db';

const router = Router();

// GET /api/portal/designs - Fetch customer CAD 3D site designs
router.get('/', async (req: Request, res: Response) => {
  try {
    const result = await query(
      'SELECT * FROM designs ORDER BY updated_at DESC LIMIT 10'
    );
    res.json(result.rows || []);
  } catch (err: any) {
    // Fallback demo designs
    res.json([
      {
        id: 'DSN-2026-001',
        title: 'Primary Rooftop Solar Layout',
        roof_type: 'Flat Concrete Slab',
        panel_count: 16,
        capacity_kw: 8.64,
        annual_yield_kwh: 12850,
        tilt_deg: 22,
        azimuth_deg: 180,
        status: 'Approved'
      }
    ]);
  }
});

// GET /api/portal/designs/:id - Fetch single design spec
router.get('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  res.json({
    id,
    title: 'Customer Rooftop 3D Model',
    roof_type: 'Flat Concrete Slab',
    panel_count: 16,
    capacity_kw: 8.64,
    annual_yield_kwh: 12850,
    tilt_deg: 22,
    azimuth_deg: 180,
    status: 'Approved'
  });
});

export default router;
