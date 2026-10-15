import { Request, Response } from 'express';
import { query } from '../config/db';

export const getProjects = async (req: Request, res: Response) => {
  try {
    const result = await query('SELECT * FROM projects ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error: any) {
    console.error('Error in getProjects controller:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getProjectById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await query('SELECT * FROM projects WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.json(result.rows[0]);
  } catch (error: any) {
    console.error('Error in getProjectById controller:', error);
    res.status(500).json({ error: error.message });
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
      assigned_to = 'Rajesh Kumar (Lead Tech)',
      design_data = null
    } = req.body;

    const projectId = id || `PRJ-${Math.floor(1000 + Math.random() * 9000)}`;

    const insertQuery = `
      INSERT INTO projects (id, title, address, status, phase, panels, total_amount, net_payable, subsidy, assigned_to, design_data)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      ON CONFLICT (id) DO UPDATE SET
        title = EXCLUDED.title,
        status = EXCLUDED.status,
        phase = EXCLUDED.phase,
        panels = EXCLUDED.panels,
        total_amount = EXCLUDED.total_amount,
        net_payable = EXCLUDED.net_payable,
        subsidy = EXCLUDED.subsidy,
        assigned_to = EXCLUDED.assigned_to,
        design_data = EXCLUDED.design_data,
        updated_at = CURRENT_TIMESTAMP
      RETURNING *;
    `;

    const result = await query(insertQuery, [
      projectId,
      title || 'Residential Rooftop 6.5 kWp',
      address || 'Plot 42, Green Valley Enclave, Sector 8',
      status,
      phase,
      panels,
      total_amount,
      net_payable,
      subsidy,
      assigned_to,
      design_data ? JSON.stringify(design_data) : null
    ]);

    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    console.error('Error in createProject controller:', error);
    res.status(500).json({ error: error.message });
  }
};

export const deleteProject = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM projects WHERE id = $1', [id]);
    res.json({ success: true, message: `Project ${id} deleted` });
  } catch (error: any) {
    console.error('Error in deleteProject controller:', error);
    res.status(500).json({ error: error.message });
  }
};
