import { Request, Response } from 'express';
import { query } from '../config/db';

export const getQuotations = async (req: Request, res: Response) => {
  try {
    const result = await query('SELECT * FROM quotations ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error: any) {
    console.error('Error in getQuotations controller:', error);
    res.status(500).json({ error: error.message });
  }
};

export const createQuotation = async (req: Request, res: Response) => {
  try {
    const {
      id,
      title,
      project_id,
      system_size = '6.5 kWp',
      panel_type = 'Mono PERC 540W',
      inverter_type = '6 kW Hybrid',
      roof_type = 'RCC Concrete Flat',
      panel_count = 12,
      gross_price = 345000,
      subsidy = 78000,
      net_payable = 267000,
      advance_due = 53400,
      advance_paid = false,
      status = 'SENT',
      bom_summary = '12x 540W Tier-1 Panels • 6 kW Inverter • Mounting Structures • Lightning Arrestor & Earthing Kit',
      warranty = '25-Year Linear Performance Warranty & Comprehensive EPC Guarantee'
    } = req.body;

    const quoteId = id || `QTN-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

    const insertQuery = `
      INSERT INTO quotations (
        id, title, project_id, system_size, panel_type, inverter_type, roof_type,
        panel_count, gross_price, subsidy, net_payable, advance_due, advance_paid, status, bom_summary, warranty
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        advance_paid = EXCLUDED.advance_paid,
        status = EXCLUDED.status,
        updated_at = CURRENT_TIMESTAMP
      RETURNING *;
    `;

    const result = await query(insertQuery, [
      quoteId,
      title || 'Turnkey Rooftop Solar 6.5 kWp EPC',
      project_id || null,
      system_size,
      panel_type,
      inverter_type,
      roof_type,
      panel_count,
      gross_price,
      subsidy,
      net_payable,
      advance_due,
      advance_paid,
      status,
      bom_summary,
      warranty
    ]);

    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    console.error('Error in createQuotation controller:', error);
    res.status(500).json({ error: error.message });
  }
};

export const payAdvance = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { paymentRef, paymentMethod = 'UPI / NetBanking' } = req.body;

    const updateQuery = `
      UPDATE quotations
      SET advance_paid = TRUE, status = 'ADVANCE_PAID', updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *;
    `;

    const result = await query(updateQuery, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Quotation not found' });
    }

    const quote = result.rows[0];
    if (quote.project_id) {
      await query(
        `UPDATE projects SET status = 'SURVEY_SCHEDULED', phase = 'survey', updated_at = CURRENT_TIMESTAMP WHERE id = $1`,
        [quote.project_id]
      );
    }

    res.json({
      success: true,
      quotation: quote,
      paymentRef: paymentRef || `TXN-${Date.now()}`,
      message: 'Advance payment confirmed and recorded in database'
    });
  } catch (error: any) {
    console.error('Error in payAdvance controller:', error);
    res.status(500).json({ error: error.message });
  }
};

export const deleteQuotation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM quotations WHERE id = $1', [id]);
    res.json({ success: true, message: `Quotation ${id} deleted` });
  } catch (error: any) {
    console.error('Error in deleteQuotation controller:', error);
    res.status(500).json({ error: error.message });
  }
};
