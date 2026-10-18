import { Request, Response } from 'express';
import { query } from '../config/db';

export const getBillingStatements = async (req: Request, res: Response) => {
  try {
    const result = await query('SELECT * FROM billing_statements ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error: any) {
    console.error('Error in getBillingStatements controller:', error);
    res.status(500).json({ error: error.message });
  }
};

export const createBillingStatement = async (req: Request, res: Response) => {
  try {
    const {
      billing_month,
      utility_billed = 0.00,
      solar_saved = 12450.00,
      units_exported = 410.00,
      units_imported = 245.00,
      status = '100% Offset'
    } = req.body;

    const id = `INV-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`;
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    const discomRef = `DSC-NET-${Math.floor(10000 + Math.random() * 90000)}`;

    const insertQuery = `
      INSERT INTO billing_statements (id, billing_month, date_str, utility_billed, solar_saved, units_exported, units_imported, status, discom_ref)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *;
    `;

    const result = await query(insertQuery, [
      id,
      billing_month,
      dateStr,
      utility_billed,
      solar_saved,
      units_exported,
      units_imported,
      status,
      discomRef
    ]);

    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    console.error('Error in createBillingStatement controller:', error);
    res.status(500).json({ error: error.message });
  }
};

export const deleteBillingStatement = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM billing_statements WHERE id = $1', [id]);
    res.json({ success: true, message: `Billing statement ${id} deleted` });
  } catch (error: any) {
    console.error('Error in deleteBillingStatement controller:', error);
    res.status(500).json({ error: error.message });
  }
};
