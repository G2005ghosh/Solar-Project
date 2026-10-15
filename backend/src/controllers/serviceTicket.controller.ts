import { Request, Response } from 'express';
import { query } from '../config/db';

export const getServiceTickets = async (req: Request, res: Response) => {
  try {
    const result = await query('SELECT * FROM service_tickets ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error: any) {
    console.error('Error in getServiceTickets controller:', error);
    res.status(500).json({ error: error.message });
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

    const insertQuery = `
      INSERT INTO service_tickets (id, title, category, priority, status, description, phone, preferred_slot, date_str)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *;
    `;

    const result = await query(insertQuery, [
      ticketId,
      title,
      category,
      priority,
      'Under Review',
      description,
      phone || '+91 98765 43210',
      preferred_slot,
      dateStr
    ]);

    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    console.error('Error in createServiceTicket controller:', error);
    res.status(500).json({ error: error.message });
  }
};

export const deleteServiceTicket = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM service_tickets WHERE id = $1', [id]);
    res.json({ success: true, message: `Ticket ${id} resolved/deleted` });
  } catch (error: any) {
    console.error('Error in deleteServiceTicket controller:', error);
    res.status(500).json({ error: error.message });
  }
};
