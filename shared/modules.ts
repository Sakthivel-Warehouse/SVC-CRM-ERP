export const extras = [
  "Documents",
  "Campaigns",
  "Products",
  "Price Books",
  "Quotes",
  "Sales Orders",
  "Purchase Orders",
  "Invoices",
  "Vendors",
  "Cases",
  "Solutions",
  "SalesInbox",
  "Social",
  "Visits",
  "Services",
  "Projects",
];
export const groups: Record<string, string[]> = {
  Sales: [
    "Leads",
    "Contacts",
    "Accounts",
    "Deals",
    "Forecasts",
    "Documents",
    "Campaigns",
  ],
  Activities: ["Tasks", "Meetings", "Calls"],
  Inventory: extras.slice(2, 9),
  Support: ["Cases", "Solutions"],
  Integrations: ["SalesInbox", "Social", "Visits"],
};
export const labels: Record<string, string> = {
  Documents: "Document URL",
  Campaigns: "Channel",
  Products: "SKU",
  "Price Books": "Product / SKU",
  Quotes: "Quote number",
  "Sales Orders": "Order number",
  "Purchase Orders": "Purchase reference",
  Invoices: "Invoice number",
  Cases: "Priority",
  Solutions: "Topic",
  Social: "Post URL",
  Visits: "Location",
  Services: "Duration",
  Projects: "Owner",
  SalesInbox: "Recipient name",
  Vendors: "Category",
};
export const options: Record<string, string[]> = {
  Subscriptions: ["Trial", "Active", "Paused", "Cancelled"],
  Licenses: ["Active", "Expired", "Revoked"],
  "Support Tickets": ["Open", "In progress", "Resolved"],
  Renewals: ["Upcoming", "Renewed", "Declined"],
  Deployments: ["Planned", "In progress", "Live", "Rolled back"],
  "Feature Requests": ["Submitted", "Planned", "Released"],
  "SLA Agreements": ["Draft", "Active", "Expired"],
  "Customer Onboarding": ["New", "In progress", "Completed"],
  Documents: ["Draft", "In review", "Approved"],
  Campaigns: ["Planned", "Running", "Completed"],
  Products: ["Active", "Out of stock", "Discontinued"],
  "Price Books": ["Active", "Archived"],
  Quotes: ["Draft", "Sent", "Accepted", "Declined"],
  "Sales Orders": ["Pending", "Confirmed", "Fulfilled", "Cancelled"],
  "Purchase Orders": ["Created", "Pending", "Ordered", "Received", "Cancelled"],
  Invoices: ["Draft", "Sent", "Paid", "Overdue"],
  Vendors: ["Active", "Inactive"],
  Cases: ["Open", "In progress", "Resolved"],
  Solutions: ["Draft", "Published"],
  SalesInbox: ["Draft", "Sent", "Received"],
  Social: ["Draft", "Scheduled", "Published"],
  Visits: ["Open", "Completed"],
  Services: ["Available", "Paused"],
  Projects: ["Planned", "In progress", "Completed", "On hold"],
};
export const valued = (s: string) =>
  [
    "Deals",
    ...extras.slice(2, 8),
    "Services",
    "Projects",
    "Campaigns",
  ].includes(s);
export const scheduled = (s: string) =>
  ["Tasks", "Meetings", "Calls", "Visits"].includes(s);
export const contacts = (s: string) =>
  ["Leads", "Contacts", "Accounts", "Vendors", "Cases", "SalesInbox"].includes(
    s,
  );
export const singular = (s: string) =>
  (({ SalesInbox: "Email", Social: "Social post" }) as Record<string, string>)[
    s
  ] || s.replace(/ies$/, "y").replace(/s$/, "");
export const forecasts = (rows: import("./data").Row[]) => {
  const weights: Record<string, number> = {
    Qualification: 0.2,
    Discovery: 0.4,
    Proposal: 0.6,
    Negotiation: 0.8,
  };
  return rows
    .filter((r) => r.type === "Deals" && Object.hasOwn(weights, r.status))
    .map((r) => ({ ...r, expected: r.amount * weights[r.status] }));
};
