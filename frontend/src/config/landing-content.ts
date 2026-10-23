export interface StatItem {
  value: string;
  label: string;
  detail: string;
}

export interface FeatureItem {
  title: string;
  description: string;
  icon: string;
  href: string;
}

export const LANDING_CONTENT = {
  hero: {
    badge: "Next-Gen Clean Energy Infrastructure",
    title: "Solar Engineering, EPC Workflow & Grid Intelligence",
    subtitle: "From 3D LiDAR roof CAD design to PM Surya Ghar subsidies and dispatch management—ApnaSolar powers India's high-velocity residential and commercial solar installers.",
    ctaPrimary: { label: "Launch Solar Calculator", href: "/calculator" },
    ctaSecondary: { label: "EPC Business Portal", href: "/business" },
  },
  stats: [
    { value: "50+ MW", label: "Capacity Installed", detail: "Across rooftop & commercial sites" },
    { value: "99.4%", label: "Grid Up-Time", detail: "Real-time telemetry monitoring" },
    { value: "₹78,000", label: "Max Govt. Subsidy", detail: "Direct DBST integration" },
    { value: "48 Hours", label: "Survey to Proposal", detail: "Automated BOM & quote engine" },
  ] as StatItem[],
  features: [
    {
      title: "Interactive 3D Roof Modeler",
      description: "Draw complex building perimeters, place monocrystalline panels with shadow azimuth angles, and calculate real-time tilt generation.",
      icon: "Boxes",
      href: "/portal/site-designer",
    },
    {
      title: "Automated BOM & Invoicing",
      description: "Generate itemized Bill of Materials with Tier-1 modules, string inverters, and BOS hardware connected to live supplier price lists.",
      icon: "FileSpreadsheet",
      href: "/business/quotations",
    },
    {
      title: "Mobile Installer Field Dispatch",
      description: "Equip on-site field technicians with offline sync, GPS proof-of-work, and digital commissioning check-offs.",
      icon: "HardHat",
      href: "/installer",
    },
    {
      title: "Subsidy & Net-Metering Tracker",
      description: "Track DISCOM state approvals, net-meter installation, and consumer MNRE portal subsidy disbursements end-to-end.",
      icon: "ShieldCheck",
      href: "/subsidy",
    },
  ] as FeatureItem[],
  contact: {
    phone: "+91 (800) 456-7890",
    email: "contact@apnasolar.in",
    address: "ApnaSolar CleanTech Tower, Electronic City, Bengaluru, Karnataka 560100",
  }
};
