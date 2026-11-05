import { updateById } from '../config/db';

export class AssignmentService {
  async assignLeadTechnician(projectId: string, technicianId: string) {
    try {
      const updated = await updateById('projects', projectId, {
        assigned_tech_id: technicianId,
        status: 'Survey Scheduled',
      });
      return updated;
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
