import { ENV } from '../config/env';

export function configuredSuperAdminEmail(): string {
  return (process.env.SUPER_ADMIN_EMAIL || '').trim().toLowerCase();
}

export function levenshtein(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const matrix: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));
  for (let i = 0; i < rows; i++) matrix[i][0] = i;
  for (let j = 0; j < cols; j++) matrix[0][j] = j;
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[a.length][b.length];
}

/** Dev-only hint when admin login email is likely a typo of SUPER_ADMIN_EMAIL */
export function suggestSuperAdminEmail(attempt: string): string | null {
  if (ENV.isProduction) return null;
  const canonical = configuredSuperAdminEmail();
  if (!canonical || !attempt) return null;
  const normalized = attempt.toLowerCase().trim();
  if (normalized === canonical) return null;
  const [attemptLocal, attemptDomain] = normalized.split('@');
  const [canonicalLocal, canonicalDomain] = canonical.split('@');
  if (!attemptLocal || !attemptDomain || !canonicalLocal || !canonicalDomain) return null;
  if (attemptDomain !== canonicalDomain) return null;
  const distance = levenshtein(attemptLocal, canonicalLocal);
  if (distance > 0 && distance <= 2) return canonical;
  return null;
}

export function adminLoginDevHint(reason: 'missing-user' | 'bad-password' | 'no-password'): string | null {
  if (ENV.isProduction) return null;
  const email = configuredSuperAdminEmail();
  if (!email) {
    return 'Set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD (min 8 chars) in backend/.env, then restart the API.';
  }
  if (reason === 'missing-user') {
    return `No account for this email. Local administrator login uses ${email} (backend/.env SUPER_ADMIN_EMAIL).`;
  }
  if (reason === 'bad-password') {
    return `Password did not match. Use SUPER_ADMIN_PASSWORD from backend/.env for ${email}.`;
  }
  return `Administrator accounts use password login (${email}).`;
}
