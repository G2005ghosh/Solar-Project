import { Router, Request, Response } from 'express';
import { query } from '../../config/db';

const router = Router();

// GET /api/portal/designs - Fetch customer CAD 3D site designs
router.get('/', async (req: Request, res: Response) => {
  try {
    const result = await query(
      'SELECT * FROM site_designs ORDER BY updated_at DESC'
    );
    res.json(result.rows || []);
  } catch (err: any) {
    console.error('Error fetching site_designs:', err);
    res.status(500).json({ error: 'Failed to fetch site designs' });
  }
});

// GET /api/portal/designs/:id - Fetch single design spec
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await query(
      'SELECT * FROM site_designs WHERE id = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Design not found' });
    }
    res.json(result.rows[0]);
  } catch (err: any) {
    console.error('Error fetching design by id:', err);
    res.status(500).json({ error: 'Failed to fetch design' });
  }
});

// POST /api/portal/designs - Save or update design draft
router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      id,
      user_id,
      name,
      location_title,
      address,
      panels_count,
      capacity_kw,
      design_data
    } = req.body;

    const designId = id || `DRAFT-${Date.now().toString().slice(-4)}`;
    const designName = name || 'Custom Rooftop Array';

    const result = await query(
      `INSERT INTO site_designs (id, user_id, name, location_title, address, panels_count, capacity_kw, design_data, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         location_title = EXCLUDED.location_title,
         address = EXCLUDED.address,
         panels_count = EXCLUDED.panels_count,
         capacity_kw = EXCLUDED.capacity_kw,
         design_data = EXCLUDED.design_data,
         updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [
        designId,
        user_id || 'customer-default',
        designName,
        location_title || '',
        address || '',
        panels_count || 0,
        capacity_kw || 0,
        JSON.stringify(design_data || {})
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    console.error('Error creating/saving site design:', err);
    res.status(500).json({ error: 'Failed to save site design' });
  }
});

// DELETE /api/portal/designs/:id - Delete a design draft
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM site_designs WHERE id = $1', [id]);
    res.json({ success: true, message: 'Design deleted successfully' });
  } catch (err: any) {
    console.error('Error deleting site design:', err);
    res.status(500).json({ error: 'Failed to delete site design' });
  }
});

export default router;
