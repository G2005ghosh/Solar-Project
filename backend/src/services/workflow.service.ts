import { randomUUID } from 'crypto';
import { ProjectStatus } from '../shared/workflow/statuses';
import { canTransition, Role } from '../shared/workflow/transitions';
import { insertDoc, updateById } from '../config/db';
import { NotificationService } from './notification.service';

export class WorkflowService {
  private notificationService: NotificationService;

  constructor() {
    this.notificationService = new NotificationService();
  }

  /**
   * One unified backend function that checks allowed transitions, updates the status,
   * logs the change for auditing, and triggers stage-specific notifications.
   */
  async changeStatus(
    projectId: string,
    currentStatus: ProjectStatus,
    newStatus: ProjectStatus,
    userId: string,
    userRole: Role,
    metadata: Record<string, any> = {}
  ) {
    // 1. Verify Transition Rules
    if (!canTransition(currentStatus, newStatus, userRole)) {
      throw new Error(`Invalid transition from ${currentStatus} to ${newStatus} for role: ${userRole}`);
    }

    const updated = await updateById('projects', projectId, { status: newStatus });
    if (!updated) throw new Error('Database update failed');
    const project = {
      id: projectId,
      customer_id: updated.user_id || updated.customer_id || 'cust_123',
      installer_id: updated.assigned_tech_id || updated.installer_id || 'inst_456',
    };

    await insertDoc('project_history', randomUUID(), {
      project_id: projectId,
      previous_status: currentStatus,
      new_status: newStatus,
      changed_by: userId,
      role: userRole,
      metadata,
    });

    // 4. Trigger Automations & Notifications
    await this.triggerFollowupActions(projectId, newStatus, project);

    return project;
  }

  private async triggerFollowupActions(projectId: string, status: ProjectStatus, projectData: any) {
    switch (status) {
      case ProjectStatus.DESIGN_SUBMITTED:
        await this.notificationService.notifyAdmin(`New design submitted for project ${projectId}`);
        break;
      case ProjectStatus.SURVEY_SCHEDULED:
        await this.notificationService.notifyInstaller(projectData.installer_id, `You have a new survey scheduled for project ${projectId}`);
        await this.notificationService.notifyCustomer(projectData.customer_id, `Your site survey has been scheduled.`);
        break;
      case ProjectStatus.SURVEY_DONE:
        await this.notificationService.notifyEngineer(`Survey completed for project ${projectId}. Site requires design review.`);
        break;
      case ProjectStatus.REJECTED:
        await this.notificationService.notifyCustomer(projectData.customer_id, `Important update regarding your site feasibility.`);
        break;
      case ProjectStatus.QUOTE_SENT:
        await this.notificationService.notifyCustomer(projectData.customer_id, `Your solar quote is ready for review!`);
        break;
      case ProjectStatus.ADVANCE_PAID:
        await this.notificationService.notifyAdmin(`Advance payment received for project ${projectId}`);
        break;
    }
  }
}
