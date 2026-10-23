import { Router, Request, Response } from 'express';
import { query } from '../../config/db';

const router = Router();

// GET /api/installer/jobs/assigned - Returns real projects from PostgreSQL
router.get('/assigned', async (req: Request, res: Response) => {
  try {
    const resDb = await query('SELECT * FROM projects ORDER BY created_at DESC LIMIT 20');
    if (resDb.rows && resDb.rows.length > 0) {
      const mapped = resDb.rows.map((p: any) => ({
        id: p.id,
        projectTitle: p.title,
        name: p.title,
        address: p.address,
        stage: p.status === 'SURVEY_SCHEDULED' ? 'Site Survey' : (p.status || 'Site Survey'),
        status: p.status,
        phase: p.phase || 'survey',
        panels: p.panels || 12,
        system_capacity_kw: p.system_capacity_kw || 6.5,
        scheduledDate: p.submitted_date ? new Date(p.submitted_date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : 'Oct 21, 2026',
        assignedTech: p.assigned_to || 'Mike Tech'
      }));
      return res.json(mapped);
    }
    return res.json([]);
  } catch (error: any) {
    console.error('Error fetching assigned installer jobs:', error);
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/installer/jobs/:id/phase - Advances project phase in PostgreSQL
router.patch('/:id/phase', async (req: Request, res: Response) => {
  try {
    const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { status, phase, progress } = req.body;

    const updateRes = await query(
      `UPDATE projects 
       SET status = COALESCE($1, status), 
           phase = COALESCE($2, phase),
           updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [status, phase, idParam]
    );

    if (updateRes.rows.length === 0) {
      return res.status(404).json({ error: `Project ${idParam} not found` });
    }
    res.json({ success: true, project: updateRes.rows[0], progress });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/installer/jobs/compliance-report - Saves compliance photos and signature to DB
router.post('/compliance-report', async (req: Request, res: Response) => {
  try {
    const { id, project_id, installer_name, notes, signature, assets } = req.body;
    const reportId = id || `RPT-${Date.now().toString().slice(-6)}`;

    const insertRes = await query(
      `INSERT INTO compliance_reports (id, project_id, installer_name, notes, signature, assets)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO UPDATE SET
         notes = EXCLUDED.notes,
         signature = EXCLUDED.signature,
         assets = EXCLUDED.assets
       RETURNING *`,
      [reportId, project_id || 'PRJ-1042', installer_name || 'Technician', notes || '', signature || '', JSON.stringify(assets || [])]
    );

    res.json({ success: true, report: insertRes.rows[0] });
  } catch (error: any) {
    console.error('Error saving compliance report:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
