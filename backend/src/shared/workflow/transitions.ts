import { ProjectStatus } from './statuses';

export type Role = 'customer' | 'admin' | 'installer' | 'engineer' | 'system';

export interface TransitionRule {
  to: ProjectStatus[];
  allowedRoles: Role[];
}

export const WorkflowTransitions: Record<ProjectStatus, TransitionRule> = {
  [ProjectStatus.DRAFT]: {
    to: [ProjectStatus.DESIGN_SUBMITTED],
    allowedRoles: ['customer', 'admin']
  },
  [ProjectStatus.DESIGN_SUBMITTED]: {
    to: [ProjectStatus.UNDER_REVIEW],
    allowedRoles: ['admin']
  },
  [ProjectStatus.UNDER_REVIEW]: {
    to: [ProjectStatus.SURVEY_SCHEDULED, ProjectStatus.REJECTED],
    allowedRoles: ['admin']
  },
  [ProjectStatus.SURVEY_SCHEDULED]: {
    to: [ProjectStatus.SURVEY_DONE],
    allowedRoles: ['installer', 'admin']
  },
  [ProjectStatus.SURVEY_DONE]: {
    to: [ProjectStatus.DESIGN_FINALIZED, ProjectStatus.REJECTED],
    allowedRoles: ['engineer', 'admin']
  },
  [ProjectStatus.DESIGN_FINALIZED]: {
    to: [ProjectStatus.QUOTE_SENT],
    allowedRoles: ['admin']
  },
  [ProjectStatus.QUOTE_SENT]: {
    to: [ProjectStatus.QUOTE_ACCEPTED, ProjectStatus.REJECTED],
    allowedRoles: ['customer', 'admin']
  },
  [ProjectStatus.QUOTE_ACCEPTED]: {
    to: [ProjectStatus.ADVANCE_PAID],
    allowedRoles: ['customer', 'system', 'admin']
  },
  [ProjectStatus.ADVANCE_PAID]: {
    to: [ProjectStatus.MATERIALS_ORDERED],
    allowedRoles: ['admin']
  },
  [ProjectStatus.MATERIALS_ORDERED]: {
    to: [ProjectStatus.INSTALLATION_SCHEDULED],
    allowedRoles: ['admin']
  },
  [ProjectStatus.INSTALLATION_SCHEDULED]: {
    to: [ProjectStatus.INSTALLATION_IN_PROGRESS],
    allowedRoles: ['installer', 'admin']
  },
  [ProjectStatus.INSTALLATION_IN_PROGRESS]: {
    to: [ProjectStatus.COMMISSIONING],
    allowedRoles: ['installer', 'admin']
  },
  [ProjectStatus.COMMISSIONING]: {
    to: [ProjectStatus.COMPLETED],
    allowedRoles: ['admin']
  },
  [ProjectStatus.REJECTED]: {
    to: [],
    allowedRoles: []
  },
  [ProjectStatus.COMPLETED]: {
    to: [],
    allowedRoles: []
  }
};

export const canTransition = (current: ProjectStatus, next: ProjectStatus, role: Role): boolean => {
  const rule = WorkflowTransitions[current];
  if (!rule) return false;
  return rule.to.includes(next) && rule.allowedRoles.includes(role);
};
