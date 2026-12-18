import { types } from "./data";
export const sectors: Record<string, string[]> = {
  "IT / SaaS": [
    "Subscriptions",
    "Licenses",
    "Support Tickets",
    "Renewals",
    "Deployments",
    "Feature Requests",
    "SLA Agreements",
    "Customer Onboarding",
  ],
  Manufacturing: [
    "Work Orders",
    "Production Batches",
    "Equipment",
    "Quality Inspections",
    "Maintenance Requests",
  ],
  Construction: [
    "Sites",
    "Contractors",
    "Materials",
    "Site Inspections",
    "Change Orders",
  ],
  "Real Estate": ["Properties", "Site Tours", "Bookings", "Leases"],
  Education: ["Students", "Courses", "Admissions", "Enrolments"],
  Healthcare: ["Patients", "Appointments", "Referrals", "Care Plans"],
  "Financial Services": [
    "Portfolios",
    "Loan Applications",
    "Policy Reviews",
    "Claims",
  ],
  Logistics: [
    "Consignments",
    "Fleet",
    "Routes",
    "Deliveries",
    "Freight Quotes",
  ],
  Hospitality: ["Guests", "Reservations", "Rooms", "Events", "Guest Requests"],
  Retail: ["Stores", "Returns", "Shipments", "Loyalty Programs"],
};
export const standardModules = [...types.slice(0, 7), ...types.slice(9, 18)];
export type Setup = {
  hidden?: string[];
  industry: string;
  modules: string[];
  custom: string[];
};
export function validModule(s: string) {
  return (
    /^[A-Za-z][A-Za-z0-9 &()-]{0,47}$/.test(s) &&
    s === s.trim() &&
    !(s in Object.prototype) &&
    ![
      ...types,
      "Dashboard",
      "Reports",
      "Analytics",
      "Workqueue",
      "Calendar",
      "Agents",
      "Vibe",
      "MCP",
      "Forecasts",
      "Settings",
      "Profile",
      "Import",
      "record",
      "Sales",
      "Activities",
      "Inventory",
      "Support",
      "Integrations",
    ].some((x) => x.toLowerCase() === s.toLowerCase())
  );
}
