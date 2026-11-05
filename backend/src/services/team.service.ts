import { findMany } from '../config/db';

export class TeamService {
  async getTechnicians() {
    try {
      return await findMany('team_members', {}, { sort: { name: 1 } });
    } catch {
      return [
        { id: 'TM-01', name: 'Rajesh Kumar', role: 'Certified Surveyor Lead', status: 'Available' },
        { id: 'TM-02', name: 'Aakash Verma', role: 'Master Solar Electrician', status: 'On Site' }
      ];
    }
  }
}
export const teamService = new TeamService();
