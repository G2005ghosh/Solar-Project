import { Request, Response } from 'express';
import { deleteById, findById, findMany, routeParam, upsertById } from '../config/db';
import { forbidIfNotOwned, ownerScope, publicErrorMessage } from '../utils/access';

export const getProjects = async (req: Request, res: Response) => {
  try {
    const rows = await findMany('projects', ownerScope(req.user!), { sort: { created_at: -1 } });
    res.json(rows);
  } catch (error) {
    console.error('Error in getProjects controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
  }
};

export const getProjectById = async (req: Request, res: Response) => {
  try {
    const project = await findById('projects', routeParam(req.params.id));
    if (!forbidIfNotOwned(res, req.user!, project)) return;
    res.json(project);
  } catch (error) {
    console.error('Error in getProjectById controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
  }
};

export const createProject = async (req: Request, res: Response) => {
  try {
    const {
      id,
      title,
      address,
      status = 'SURVEY_SCHEDULED',
      phase = 'survey',
      panels = 12,
      total_amount = 345000,
      net_payable = 267000,
      subsidy = 78000,
      assigned_to = null,
      design_data = null
    } = req.body;

    const projectId = id || `PRJ-${Math.floor(1000 + Math.random() * 9000)}`;
    const saved = await upsertById('projects', projectId, {
      title: title || 'Residential Rooftop 6.5 kWp',
      address: address || 'Plot 42, Green Valley Enclave, Sector 8',
      status,
      phase,
      panels,
      total_amount,
      net_payable,
      subsidy,
      assigned_to: assigned_to || null,
      assigned_user_id: req.body.assigned_user_id || null,
      design_data: design_data || null,
      user_id: req.user!.id,
    });

    res.status(201).json(saved);
  } catch (error) {
    console.error('Error in createProject controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
  }
};

export const deleteProject = async (req: Request, res: Response) => {
  try {
    const id = routeParam(req.params.id);
    const project = await findById('projects', id);
    if (!forbidIfNotOwned(res, req.user!, project)) return;
    await deleteById('projects', id);
    res.json({ success: true, message: `Project ${id} deleted` });
  } catch (error) {
    console.error('Error in deleteProject controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
  }
};
