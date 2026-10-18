export const ROLES = {
  SUPER_ADMIN: 'SuperAdmin',
  ADMIN: 'Admin',
  ENGINEER: 'SolarEngineer',
  SURVEYOR: 'Surveyor',
  INSTALLER: 'Installer',
  CUSTOMER: 'Customer',
} as const;

export type AppRole = typeof ROLES[keyof typeof ROLES];
