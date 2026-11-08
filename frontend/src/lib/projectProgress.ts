/** Pipeline percent from project status/phase — a booked survey is not 45% done. */
export function progressFromStatus(
  status?: string | null,
  phase?: string | null,
  assigned = false
): number {
  const s = String(status || '').toUpperCase().replace(/[\s-]+/g, '_');
  const ph = String(phase || '').toLowerCase();

  if (s === 'COMPLETED' || ph === 'completed' || ph === 'commissioned') return 100;
  if (s.includes('COMMISSION') || ph.includes('commission')) return 90;
  if (s.includes('INSPECT') || ph.includes('inspect')) return 80;
  if (s.includes('INSTALL') || ph.includes('install')) return 55;
  if (s.includes('PERMIT') || ph.includes('permit')) return 35;
  if (s.includes('DESIGN') || ph.includes('design')) return 25;
  if (s.includes('SURVEY') || ph === 'survey' || s === 'SITE_SURVEY' || s === 'SURVEY_SCHEDULED') {
    return assigned ? 15 : 5;
  }
  return 5;
}

export function resolveProjectProgress(project: {
  progress?: number | null;
  status?: string | null;
  phase?: string | null;
  assigned_user_id?: string | null;
  assigned_to?: string | null;
}): number {
  if (typeof project.progress === 'number' && Number.isFinite(project.progress)) {
    return Math.max(0, Math.min(100, Math.round(project.progress)));
  }
  return progressFromStatus(
    project.status,
    project.phase,
    Boolean(project.assigned_user_id || (project.assigned_to && project.assigned_to !== 'UN'))
  );
}
