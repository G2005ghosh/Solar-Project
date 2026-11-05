import { listFieldTechnicians } from './assignment.service';

export class TeamService {
  async getTechnicians() {
    try {
      return await listFieldTechnicians();
    } catch (err) {
      console.error('Error loading field technicians:', err);
      return [];
    }
  }
}
export const teamService = new TeamService();
