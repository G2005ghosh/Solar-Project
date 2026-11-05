import { Router, Request, Response } from 'express';
import { deleteById, findById, findMany, routeParam, upsertById } from '../../config/db';
import { forbidIfNotOwned, ownerScope } from '../../utils/access';

const router = Router();

function asObject(value: unknown) {
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return {};
    }
  }
  return value || {};
}

router.get('/', async (req: Request, res: Response) => {
  try {
    const rows = await findMany('site_designs', ownerScope(req.user!), { sort: { updated_at: -1 } });
    res.json(rows);
  } catch (err: any) {
    console.error('Error fetching site_designs:', err);
    res.status(500).json({ error: 'Failed to fetch site designs' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const design = await findById('site_designs', routeParam(req.params.id));
    if (!forbidIfNotOwned(res, req.user!, design)) return;
    res.json(design);
  } catch (err: any) {
    console.error('Error fetching design by id:', err);
    res.status(500).json({ error: 'Failed to fetch design' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      id,
      name,
      location_title,
      address,
      panels_count,
      capacity_kw,
      design_data
    } = req.body;

    const designId = id || `DRAFT-${Date.now().toString().slice(-4)}`;
    const saved = await upsertById('site_designs', designId, {
      user_id: req.user!.id,
      name: name || 'Custom Rooftop Array',
      location_title: location_title || '',
      address: address || '',
      panels_count: panels_count || 0,
      capacity_kw: capacity_kw || 0,
      design_data: asObject(design_data),
    });

    res.status(201).json(saved);
  } catch (err: any) {
    console.error('Error creating/saving site design:', err);
    res.status(500).json({ error: 'Failed to save site design' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const existing = await findById('site_designs', routeParam(req.params.id));
    if (!forbidIfNotOwned(res, req.user!, existing)) return;
    await deleteById('site_designs', routeParam(req.params.id));
    res.json({ success: true, message: 'Design deleted successfully' });
  } catch (err: any) {
    console.error('Error deleting site design:', err);
    res.status(500).json({ error: 'Failed to delete site design' });
  }
});

export default router;
