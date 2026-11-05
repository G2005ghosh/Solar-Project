import { findById, findMany } from '../config/db';

export class ProjectService {
  async getAllProjects() {
    try {
      return await findMany('projects', {}, { sort: { created_at: -1 } });
    } catch {
      return [];
    }
  }

  async getProjectById(id: string) {
    try {
      return await findById('projects', id);
    } catch {
      return null;
    }
  }
}
export const projectService = new ProjectService();
