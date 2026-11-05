import { Request, Response } from 'express';
import { deleteById, findById, findMany, insertDoc, routeParam } from '../config/db';
import { forbidIfNotOwned, ownerScope, publicErrorMessage } from '../utils/access';
import { stripHtml } from '../utils/sanitizeHtml';

export const getServiceTickets = async (req: Request, res: Response) => {
  try {
    res.json(await findMany('service_tickets', ownerScope(req.user!), { sort: { created_at: -1 } }));
  } catch (error) {
    console.error('Error in getServiceTickets controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
  }
};

export const createServiceTicket = async (req: Request, res: Response) => {
  try {
    const {
      title,
      category,
      priority = 'Medium',
      description,
      phone,
      preferred_slot = 'Morning (9 AM - 1 PM)'
    } = req.body;

    const ticketId = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

    const created = await insertDoc('service_tickets', ticketId, {
      title: stripHtml(title).slice(0, 200),
      category: stripHtml(category).slice(0, 80),
      priority: stripHtml(priority).slice(0, 32),
      status: 'Under Review',
      description: stripHtml(description).slice(0, 4000),
      phone: stripHtml(phone).slice(0, 32),
      preferred_slot: stripHtml(preferred_slot).slice(0, 80),
      date_str: dateStr,
      user_id: req.user!.id,
    });

    res.status(201).json(created);
  } catch (error) {
    console.error('Error in createServiceTicket controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
  }
};

export const deleteServiceTicket = async (req: Request, res: Response) => {
  try {
    const id = routeParam(req.params.id);
    const ticket = await findById('service_tickets', id);
    if (!forbidIfNotOwned(res, req.user!, ticket)) return;
    await deleteById('service_tickets', id);
    res.json({ success: true, message: `Ticket ${id} resolved/deleted` });
  } catch (error) {
    console.error('Error in deleteServiceTicket controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
  }
};
