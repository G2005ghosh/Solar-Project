import { query } from '../config/db';

export class TeamService {
  async getTechnicians() {
    try {
      const res = await query(`SELECT * FROM team_members ORDER BY name ASC`);
      return res.rows;
    } catch {
      return [
        { id: 'TM-01', name: 'Rajesh Kumar', role: 'Certified Surveyor Lead', status: 'Available' },
        { id: 'TM-02', name: 'Aakash Verma', role: 'Master Solar Electrician', status: 'On Site' }
      ];
    }
  }
}
export const teamService = new TeamService();
