import { Router, Request, Response } from 'express';
import { leadService } from '../../services/lead.service';
import { col, findById, insertDoc, routeParam, updateById } from '../../config/db';
import { deleteLooseUser, findLooseContact, findLooseUser, listCrmContacts } from '../../db/crm';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    res.json(await listCrmContacts(50));
  } catch (err) {
    res.json([]);
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const cleanId = routeParam(req.params.id).replace(/^LD-/i, '').toLowerCase();
    const contact = await findLooseContact(cleanId);
    if (contact) {
      return res.json(contact);
    }
    return res.status(404).json({ error: 'Lead not found' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve lead details' });
  }
});

router.post('/:id/convert', async (req: Request, res: Response) => {
  try {
    const cleanId = routeParam(req.params.id).replace(/^LD-/i, '').toLowerCase();
    const existing = await findLooseUser(cleanId);
    if (!existing) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    const convertedUser = await updateById('users', String(existing.id), {
      role: 'Customer',
      status: 'Active',
      lead_status: 'Converted',
    });
    const customerId = convertedUser?.id || existing.id;
    const technicianId = req.body.technicianId || req.body.assigned_user_id;

    const projectsCol = await col('projects');
    const existingProject = await projectsCol.findOne({ user_id: customerId });

    let projectId: string | null = null;
    if (!existingProject) {
      projectId = `PRJ-${Math.floor(1000 + Math.random() * 9000)}`;
      const pName = `${convertedUser?.name || existing.name || 'Customer'} Rooftop Solar System`;
      const technician = technicianId ? await findById('users', String(technicianId)) : null;
      await insertDoc('projects', projectId, {
        title: pName,
        address: convertedUser?.address || existing.address || 'Address to be confirmed',
        status: 'SURVEY_SCHEDULED',
        phase: 'survey',
        system_capacity_kw: 5.0,
        user_id: customerId,
        assigned_user_id: technician ? String(technician.id) : null,
        assigned_to: technician ? technician.name : null,
        assigned_email: technician ? technician.email : null,
      });
    } else {
      projectId = String(existingProject._id);
    }

    res.json({
      success: true,
      message: 'Lead successfully converted to Customer and Solar Project pipeline created.',
      customerId,
      projectId,
      user: convertedUser
        ? {
            id: convertedUser.id,
            name: convertedUser.name,
            email: convertedUser.email,
            phone: convertedUser.phone,
            role: convertedUser.role,
            status: convertedUser.status,
          }
        : null,
    });
  } catch (err: any) {
    console.error('Error converting lead to customer:', err);
    res.status(500).json({ error: 'Failed to convert lead to customer' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  const result = await leadService.captureLead(req.body);
  res.status(201).json(result);
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const cleanId = routeParam(req.params.id).replace(/^LD-/i, '').toLowerCase();
    const deleted = await deleteLooseUser(cleanId);

    if (deleted) {
      return res.json({
        success: true,
        message: 'Lead deleted successfully',
        deleted,
      });
    }

    return res.status(404).json({ error: 'Lead not found or already deleted' });
  } catch (err: any) {
    console.error('Error deleting lead:', err);
    res.status(500).json({ error: 'Failed to delete lead from database' });
  }
});

export default router;
