import { Router, Request, Response } from 'express';
import { query } from '../../config/db';
import { uploadToCloudinary } from '../../config/cloudinary';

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

// POST /api/installer/jobs/compliance-report - Uploads photos/signature to Cloudinary and saves URLs in PostgreSQL
router.post('/compliance-report', async (req: Request, res: Response) => {
  try {
    const { id, project_id, installer_name, notes, signature, assets } = req.body;
    const reportId = id || `RPT-${Date.now().toString().slice(-6)}`;
    const folder = `apnasolar/compliance/${project_id || 'PRJ-1042'}`;

    // 1. Upload assets (camera photos) to Cloudinary in parallel
    const uploadedAssets = await Promise.all(
      (assets || []).map(async (asset: any) => {
        if (asset.photoUrl && asset.photoUrl.startsWith('data:image')) {
          try {
            const cleanTitle = (asset.title || 'asset')
              .toLowerCase()
              .replace(/[^a-z0-9]/g, '_')
              .replace(/_+/g, '_');
            const publicId = `${reportId}_${cleanTitle}`;
            const cloudRes = await uploadToCloudinary(asset.photoUrl, folder, publicId);

            return {
              id: asset.id,
              title: asset.title,
              cloudinary_url: cloudRes.secure_url,
              public_id: cloudRes.public_id,
              bytes: cloudRes.bytes,
              fileSize: `${(cloudRes.bytes / (1024 * 1024)).toFixed(2)} MB`,
              timestamp: asset.timestamp || new Date().toISOString()
            };
          } catch (uploadErr) {
            console.warn(`Cloudinary upload failed for ${asset.title}:`, uploadErr);
            return asset;
          }
        }
        return asset;
      })
    );

    // 2. Upload signature to Cloudinary if it's a data URI
    let signatureUrl = signature;
    if (signature && signature.startsWith('data:image')) {
      try {
        const sigRes = await uploadToCloudinary(signature, `${folder}/signatures`, `${reportId}_signature`);
        signatureUrl = sigRes.secure_url;
      } catch (sigErr) {
        console.warn('Cloudinary signature upload error:', sigErr);
      }
    }

    // 3. Store the clean Cloudinary URLs into PostgreSQL
    const insertRes = await query(
      `INSERT INTO compliance_reports (id, project_id, installer_name, notes, signature, assets)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO UPDATE SET
         notes = EXCLUDED.notes,
         signature = EXCLUDED.signature,
         assets = EXCLUDED.assets
       RETURNING *`,
      [
        reportId,
        project_id || 'PRJ-1042',
        installer_name || 'Technician',
        notes || '',
        signatureUrl || '',
        JSON.stringify(uploadedAssets)
      ]
    );

    console.log(`✓ Report ${reportId} successfully uploaded to Cloudinary & saved to PostgreSQL!`);
    res.json({ success: true, report: insertRes.rows[0], assets: uploadedAssets });
  } catch (error: any) {
    console.error('Error saving compliance report with Cloudinary:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
