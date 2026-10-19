import { ProjectStatus } from './statuses';

// Internal/Admin facing labels
export const StatusLabels: Record<ProjectStatus, string> = {
  [ProjectStatus.DRAFT]: 'Draft',
  [ProjectStatus.DESIGN_SUBMITTED]: 'Design Submitted',
  [ProjectStatus.UNDER_REVIEW]: 'Under Review',
  [ProjectStatus.SURVEY_SCHEDULED]: 'Survey Scheduled',
  [ProjectStatus.SURVEY_DONE]: 'Survey Completed',
  [ProjectStatus.DESIGN_FINALIZED]: 'Design Finalized',
  [ProjectStatus.REJECTED]: 'Not Feasible',
  [ProjectStatus.QUOTE_SENT]: 'Quote Sent',
  [ProjectStatus.QUOTE_ACCEPTED]: 'Quote Accepted',
  [ProjectStatus.ADVANCE_PAID]: 'Advance Paid',
  [ProjectStatus.MATERIALS_ORDERED]: 'Materials Ordered',
  [ProjectStatus.INSTALLATION_SCHEDULED]: 'Installation Scheduled',
  [ProjectStatus.INSTALLATION_IN_PROGRESS]: 'Installation in Progress',
  [ProjectStatus.COMMISSIONING]: 'Commissioning / Paperwork',
  [ProjectStatus.COMPLETED]: 'Completed & Active'
};

// Friendly labels for customers
export const CustomerFacingLabels: Record<ProjectStatus, string> = {
  ...StatusLabels,
  [ProjectStatus.DESIGN_SUBMITTED]: 'We are reviewing your design',
  [ProjectStatus.UNDER_REVIEW]: 'Review in Progress',
  [ProjectStatus.SURVEY_SCHEDULED]: 'Site Survey Scheduled',
  [ProjectStatus.SURVEY_DONE]: 'Survey Data Being Processed',
  [ProjectStatus.DESIGN_FINALIZED]: 'Finalizing Your Design',
  [ProjectStatus.REJECTED]: 'Site Not Feasible',
  [ProjectStatus.QUOTE_SENT]: 'Your Quote is Ready!',
};
