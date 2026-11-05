export function normalizeRole(role?: string): string {
  const r = (role || "").toLowerCase().replace(/[_-]+/g, " ").trim();
  if (r === "citizen") return "customer";
  if (r === "super admin" || r === "superadmin") return "admin";
  return r;
}

export function hasAllowedRole(role: string | undefined, allowed: string[]): boolean {
  const current = normalizeRole(role);
  if (current === "admin") return true;
  return allowed.map(normalizeRole).includes(current);
}
