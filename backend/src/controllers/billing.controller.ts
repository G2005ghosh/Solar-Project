import { Request, Response } from 'express';
import { deleteById, findById, findMany, insertDoc, routeParam } from '../config/db';
import { forbidIfNotOwned, ownerScope, publicErrorMessage } from '../utils/access';

export const getBillingStatements = async (req: Request, res: Response) => {
  try {
    res.json(await findMany('billing_statements', ownerScope(req.user!), { sort: { created_at: -1 } }));
  } catch (error) {
    console.error('Error in getBillingStatements controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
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

    const created = await insertDoc('billing_statements', id, {
      billing_month,
      date_str: dateStr,
      utility_billed,
      solar_saved,
      units_exported,
      units_imported,
      status,
      discom_ref: discomRef,
      user_id: req.user!.id,
    });

    res.status(201).json(created);
  } catch (error) {
    console.error('Error in createBillingStatement controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
  }
};

export const deleteBillingStatement = async (req: Request, res: Response) => {
  try {
    const id = routeParam(req.params.id);
    const statement = await findById('billing_statements', id);
    if (!forbidIfNotOwned(res, req.user!, statement)) return;
    await deleteById('billing_statements', id);
    res.json({ success: true, message: `Billing statement ${id} deleted` });
  } catch (error) {
    console.error('Error in deleteBillingStatement controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
  }
};
