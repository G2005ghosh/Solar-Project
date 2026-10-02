import { Router, Request, Response } from 'express';
import { WorkflowService } from '../../../services/workflow.service';
import { ProjectStatus } from '../../../../shared/workflow/statuses';

const router = Router();
const workflowService = new WorkflowService();

// POST /api/designs/submit
// Receives the design payload from the frontend and pushes it into the workflow engine
router.post('/submit', async (req: Request, res: Response) => {
  try {
    const { design, calculations } = req.body;
    
    // In a production app, we would create a new project in Supabase here.
    // For now, we simulate creating a new project ID.
    const projectId = `proj_${Date.now()}`;
    
    // Trigger the workflow engine (Transition: DRAFT -> DESIGN_SUBMITTED)
    // This will validate the rules, log the audit, and send the Admin a notification.
    const project = await workflowService.changeStatus(
      projectId,
      ProjectStatus.DRAFT,
      ProjectStatus.DESIGN_SUBMITTED,
      'customer_123', // Mocked user ID
      'customer',     // Role
      { design, calculations }
    );

    res.status(200).json({ 
      success: true, 
      project, 
      message: 'Your design has been submitted! An admin will review it shortly.' 
    });
    
  } catch (error: any) {
    console.error('Design Submit Error:', error);
    res.status(500).json({ error: error.message || 'Failed to submit design' });
  }
});

export default router;
