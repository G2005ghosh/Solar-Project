import { Request, Response } from 'express';
import { deleteById, findById, findMany, insertDoc, routeParam, updateById } from '../config/db';
import { forbidIfNotOwned, ownerScope, publicErrorMessage } from '../utils/access';

export const getQuotations = async (req: Request, res: Response) => {
  try {
    res.json(await findMany('quotations', ownerScope(req.user!), { sort: { created_at: -1 } }));
  } catch (error) {
    console.error('Error in getQuotations controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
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
    const existing = await findById('quotations', quoteId);
    if (existing && !forbidIfNotOwned(res, req.user!, existing)) return;

    const saved = existing
      ? await updateById('quotations', quoteId, { title: title || existing.title, advance_paid, status })
      : await insertDoc('quotations', quoteId, {
          title: title || 'Turnkey Rooftop Solar 6.5 kWp EPC',
          project_id: project_id || null,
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
          warranty,
          user_id: req.user!.id,
        });

    res.status(201).json(saved);
  } catch (error) {
    console.error('Error in createQuotation controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
  }
};

export const payAdvance = async (req: Request, res: Response) => {
  try {
    const id = routeParam(req.params.id);
    const existing = await findById('quotations', id);
    if (!forbidIfNotOwned(res, req.user!, existing)) return;

    const quote = await updateById('quotations', id, {
      advance_paid: true,
      status: 'ADVANCE_PAID',
    });
    if (!quote) {
      return res.status(404).json({ error: 'Quotation not found' });
    }

    if (quote.project_id) {
      await updateById('projects', quote.project_id, {
        status: 'SURVEY_SCHEDULED',
        phase: 'survey',
      });
    }

    res.json({
      success: true,
      quotation: quote,
      message: 'Advance payment confirmed and recorded in database'
    });
  } catch (error) {
    console.error('Error in payAdvance controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
  }
};

export const deleteQuotation = async (req: Request, res: Response) => {
  try {
    const id = routeParam(req.params.id);
    const quote = await findById('quotations', id);
    if (!forbidIfNotOwned(res, req.user!, quote)) return;
    await deleteById('quotations', id);
    res.json({ success: true, message: `Quotation ${id} deleted` });
  } catch (error) {
    console.error('Error in deleteQuotation controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
  }
};
