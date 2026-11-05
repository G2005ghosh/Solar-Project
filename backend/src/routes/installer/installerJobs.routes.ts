import { Router, Request, Response } from 'express';
import { findById, findMany, routeParam, updateById, upsertById } from '../../config/db';
import { uploadToCloudinary } from '../../config/cloudinary';
import { forbidIfNotOwned, isStaff } from '../../utils/access';

const router = Router();

router.get('/assigned', async (req: Request, res: Response) => {
  try {
    const filter = isStaff(req.user)
      ? { assigned_user_id: { $exists: true, $nin: [null, ''] } }
      : { assigned_user_id: req.user!.id };
    const rows = await findMany('projects', filter, { sort: { created_at: -1 }, limit: 20 });
    // #region agent log
    fetch('http://127.0.0.1:7580/ingest/10490f35-be1e-41d5-8a72-d673d710d488',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'e5dfa1'},body:JSON.stringify({sessionId:'e5dfa1',runId:'pre-fix',hypothesisId:'E',location:'backend/src/routes/installer/installerJobs.routes.ts:assigned',message:'Installer jobs query',data:{staff:isStaff(req.user),userIdLen:String(req.user?.id||'').length,role:req.user?.role||null,rowCount:rows.length,sampleAssigned:rows[0]?String(rows[0].assigned_user_id||''):null},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    const mapped = rows.map((p: any) => ({
      id: p.id,
      projectTitle: p.title,
      name: p.title,
      address: p.address,
      stage: p.status === 'SURVEY_SCHEDULED' ? 'Site Survey' : (p.status || 'Site Survey'),
      status: p.status,
      phase: p.phase || 'survey',
      panels: p.panels || 12,
      system_capacity_kw: p.system_capacity_kw || 6.5,
      scheduledDate: p.submitted_date ? new Date(p.submitted_date).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      assignedTech: p.assigned_to || req.user?.name,
      assignedUserId: p.assigned_user_id,
      customerId: p.user_id,
      task: p.assignment_task || null,
    }));
    return res.json(mapped);
  } catch (error: any) {
    console.error('Error fetching assigned installer jobs:', error);
    res.status(500).json({ error: 'Request failed' });
  }
});

router.patch('/:id/phase', async (req: Request, res: Response) => {
  try {
    const idParam = routeParam(req.params.id);
    const { status, phase, progress } = req.body;
    const current = await findById('projects', idParam);
    if (!forbidIfNotOwned(res, req.user!, current, ['user_id', 'assigned_to', 'assigned_user_id'])) return;

    const project = await updateById('projects', idParam, {
      status: status ?? current.status,
      phase: phase ?? current.phase,
    });
    res.json({ success: true, project, progress });
  } catch (error: any) {
    res.status(500).json({ error: 'Request failed' });
  }
});

router.post('/compliance-report', async (req: Request, res: Response) => {
  try {
    const { id, project_id, installer_name, notes, signature, assets } = req.body;
    const reportId = id || `RPT-${Date.now().toString().slice(-6)}`;
    const folder = `apnasolar/compliance/${project_id || 'PRJ-1042'}`;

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

    let signatureUrl = signature;
    if (signature && signature.startsWith('data:image')) {
      try {
        const sigRes = await uploadToCloudinary(signature, `${folder}/signatures`, `${reportId}_signature`);
        signatureUrl = sigRes.secure_url;
      } catch (sigErr) {
        console.warn('Cloudinary signature upload error:', sigErr);
      }
    }

    const report = await upsertById('compliance_reports', reportId, {
      project_id: project_id || 'PRJ-1042',
      installer_name: installer_name || 'Technician',
      notes: notes || '',
      signature: signatureUrl || '',
      assets: uploadedAssets,
    });

    console.log(`Report ${reportId} saved to MongoDB.`);
    res.json({ success: true, report, assets: uploadedAssets });
  } catch (error: any) {
    console.error('Error saving compliance report with Cloudinary:', error);
    res.status(500).json({ error: 'Request failed' });
  }
});

export default router;
