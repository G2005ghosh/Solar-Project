import { query } from '../config/db';

export class ProjectService {
  async getAllProjects() {
    try {
      const res = await query('SELECT * FROM projects ORDER BY created_at DESC');
      return res.rows;
    } catch {
      return [];
    }
  }

  async getProjectById(id: string) {
    try {
      const res = await query('SELECT * FROM projects WHERE id = $1 LIMIT 1', [id]);
      return res.rows[0] || null;
    } catch {
      return null;
    }
  }
}
export const projectService = new ProjectService();
