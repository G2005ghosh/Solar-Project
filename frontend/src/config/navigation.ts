export interface NavItem {
  label: string;
  href: string;
  icon?: string;
  badge?: string;
}

export const MARKETING_NAV_LINKS: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Solar Calculator', href: '/calculator' },
  { label: 'Services', href: '/services' },
  { label: 'Subsidies & Net Metering', href: '/subsidy' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export const PORTAL_NAV_LINKS: NavItem[] = [
  { label: 'Dashboard', href: '/portal/dashboard', icon: 'LayoutDashboard' },
  { label: 'My Projects', href: '/portal/projects', icon: 'FolderGit2' },
  { label: 'Quotations', href: '/portal/quotations', icon: 'FileText' },
  { label: 'Service Requests', href: '/portal/service-requests', icon: 'Wrench' },
  { label: 'Generation Monitoring', href: '/portal/monitoring', icon: 'Activity' },
  { label: 'Roof 3D Designer', href: '/portal/site-designer', icon: 'Sun' },
  { label: 'Documents & Subsidy', href: '/portal/documents', icon: 'FileCheck' },
  { label: 'Notifications', href: '/portal/notifications', icon: 'Bell' },
];

export const BUSINESS_NAV_LINKS: NavItem[] = [
  { label: 'Executive Dashboard', href: '/business/dashboard', icon: 'LayoutDashboard' },
  { label: 'Projects & Pipeline', href: '/business/projects', icon: 'FolderGit2' },
  { label: 'Leads & Customers', href: '/business/leads-customers', icon: 'Users' },
  { label: 'Quotations & Pricing', href: '/business/quotations', icon: 'FileText' },
  { label: 'Field Team & Dispatch', href: '/business/field-team', icon: 'HardHat' },
  { label: 'Service & AMC', href: '/business/service-requests', icon: 'Wrench' },
  { label: 'Finance & Invoicing', href: '/business/finance-accounts', icon: 'DollarSign' },
  { label: '3D CAD Site Designer', href: '/business/site-designer', icon: 'Compass' },
  { label: 'Solar AI Copilot', href: '/business/solar-ai', icon: 'Sparkles' },
  { label: 'Company Settings', href: '/business/team-settings', icon: 'Settings' },
];

export const INSTALLER_NAV_LINKS: NavItem[] = [
  { label: 'My Jobs', href: '/installer', icon: 'Briefcase' },
  { label: 'Job Schedule', href: '/installer/schedule', icon: 'Calendar' },
  { label: 'Field Reports', href: '/installer/reports', icon: 'ClipboardCheck' },
  { label: 'Dispatch Alerts', href: '/installer/notifications', icon: 'Bell' },
  { label: 'Profile & Loadout', href: '/installer/profile', icon: 'User' },
];

export const NAV_LINKS = MARKETING_NAV_LINKS;
