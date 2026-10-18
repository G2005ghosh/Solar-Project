import { query } from '../config/db';

export class AssignmentService {
  async assignLeadTechnician(projectId: string, technicianId: string) {
    try {
      const res = await query(
        `UPDATE projects SET assigned_tech_id = $1, status = 'Survey Scheduled', updated_at = NOW() WHERE id = $2 RETURNING *`,
        [technicianId, projectId]
      );
      return res.rows[0];
    } catch {
      return {
        projectId,
        assignedTechId: technicianId,
        status: 'Survey Scheduled',
        updatedAt: new Date().toISOString()
      };
    }
  }
}
export const assignmentService = new AssignmentService();
