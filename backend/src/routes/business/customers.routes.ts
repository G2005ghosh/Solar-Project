import { Router, Request, Response } from 'express';
import { routeParam } from '../../config/db';
import { deleteLooseUser, findLooseContact, listCrmContacts } from '../../db/crm';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const contacts = await listCrmContacts(50);
    res.json(contacts);
  } catch (err) {
    console.error('Error fetching customers:', err);
    res.json([]);
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const cleanId = routeParam(req.params.id).replace(/^(CUST-|LD-)/i, '').toLowerCase();
    const contact = await findLooseContact(cleanId);
    if (contact) {
      return res.json(contact);
    }
    return res.status(404).json({ error: 'Customer not found' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve customer details' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const cleanId = routeParam(req.params.id).replace(/^(CUST-|LD-)/i, '').toLowerCase();
    const deleted = await deleteLooseUser(cleanId);

    if (deleted) {
      return res.json({
        success: true,
        message: 'Customer / lead deleted successfully',
        deleted
      });
    }

    return res.status(404).json({ error: 'Customer / lead not found' });
  } catch (err: any) {
    console.error('Error deleting customer:', err);
    res.status(500).json({ error: 'Failed to delete customer' });
  }
});

export default router;
