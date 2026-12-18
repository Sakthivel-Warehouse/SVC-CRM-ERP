import { addresses, orderError } from "./orders";
import { types, blank, type Row, stages } from "./data";
import {
  contacts,
  labels,
  options,
  scheduled,
  singular,
  valued,
} from "./modules";
export type Field = {
  key: string;
  label: string;
  kind: string;
  choices: string[];
};
const f = (
  key: string,
  label: string,
  kind = "text",
  choices: string[] = [],
): Field => ({ key, label, kind, choices });
const number = (key: string, label: string) => f(key, label, "number");
const date = (key: string, label: string) => f(key, label, "date");
const note = f("notes", "Description", "textarea");
export function sections(t: string) {
  const states =
    options[t] ||
    (t === "Deals"
      ? stages
      : t === "Leads"
        ? ["New", "Contacted", "Qualified", "Unqualified", "Converted"]
        : ["Open", "Completed"]);
  const status = f(
    "status",
    t === "Deals" ? "Stage" : "Status",
    "select",
    states,
  );
  const owner = f("owner", singular(t) + " Owner");
  const parts: Record<string, Field[]> = {};
  if (t === "Campaigns") {
    parts["Campaign Information"] = [
      owner,
      f("source", "Type", "select", [
        "Email",
        "Webinar",
        "Conference",
        "Social media",
        "Advertising",
        "Other",
      ]),
      f("name", "Campaign Name"),
      status,
      date("date", "Start Date"),
      date("end", "End Date"),
      number("amount", "Expected Revenue"),
      number("budget", "Budgeted Cost"),
      number("cost", "Actual Cost"),
      number("response", "Expected Response"),
      number("sent", "Numbers sent"),
    ];
    parts["Description Information"] = [note];
    return parts;
  } else if (t === "Purchase Orders") {
    parts["Purchase Order Information"] = [
      owner,
      f("source", "PO Number"),
      f("name", "Subject"),
      f("company", "Vendor Name"),
      f("requisition", "Requisition Number"),
      f("tracking", "Tracking Number"),
      f("contact", "Contact Name"),
      date("date", "PO Date"),
      date("due", "Due Date"),
      f("carrier", "Carrier", "text", [
        "FedEx",
        "DHL",
        "UPS",
        "Blue Dart",
        "India Post",
        "Other",
      ]),
      number("excise", "Excise Duty"),
      number("salesCommission", "Sales Commission"),
      status,
    ];
    parts["Address Information"] = ["billing", "shipping"].flatMap((side) =>
      Object.entries(addresses).map(([k, v]) => f(side + k, side + " " + v)),
    );
    parts["Products"] = [
      f("lines", "Product Lines JSON"),
      f("adjustment", "Adjustment"),
      number("amount", "Grand Total"),
    ];
    parts["Terms and Conditions"] = [
      f("terms", "Terms and Conditions", "textarea"),
    ];
    parts["Description Information"] = [note];
    return parts;
  }
  if (t === "Products") {
    parts["Product Information"] = [
      owner,
      f("name", "Product Name"),
      f("source", "Product Code"),
      f("company", "Vendor Name"),
      f("active", "Product Active", "checkbox"),
      f("manufacturer", "Manufacturer"),
      f("category", "Product Category", "text", [
        "Hardware",
        "Software",
        "Services",
        "Other",
      ]),
      date("salesStart", "Sales Start Date"),
      date("salesEnd", "Sales End Date"),
      date("supportStart", "Support Start Date"),
      date("supportEnd", "Support End Date"),
      status,
    ];
    parts["Price Information"] = [
      number("amount", "Unit Price"),
      number("commission", "Commission Rate (%)"),
      number("tax", "Tax (%)"),
      f("taxable", "Taxable", "checkbox"),
    ];
    parts["Stock Information"] = [
      f("unit", "Usage Unit", "text", [
        "Box",
        "Piece",
        "Pack",
        "Dozen",
        "Hour",
        "Day",
        "Kg",
        "Metre",
        "Litre",
      ]),
      number("ordered", "Qty Ordered"),
      number("stock", "Quantity in Stock"),
      number("reorder", "Reorder Level"),
      f("handler", "Handler"),
      number("demand", "Quantity in Demand"),
    ];
  } else {
    const a = [
      owner,
      f("name", scheduled(t) || t === "SalesInbox" ? "Subject" : "Name"),
    ];
    if (t === "Accounts") a.push(f("website", "Website", "url"));
    else
      a.push(
        f(
          "company",
          scheduled(t)
            ? "Related To"
            : t === "Contacts"
              ? "Account Name"
              : "Company",
        ),
      );
    if (t === "Documents") a.push(f("folder", "Folder"));
    if (t === "Projects")
      a.push(f("deal", "Related Deal"), f("milestone", "Next Milestone"));
    if (t === "Tasks")
      a.push(
        f("priority", "Priority", "select", [
          "Highest",
          "High",
          "Normal",
          "Low",
        ]),
      );
    if (scheduled(t) || t === "Deals") a.push(f("contact", "Contact Name"));
    if (t === "Meetings")
      a.push(date("end", "End Date"), f("until", "End Time", "time"));
    if (t === "Calls")
      a.push(
        f("direction", "Call Type", "select", ["Inbound", "Outbound"]),
        f("duration", "Call Duration"),
      );
    if (!types.includes(t)) {
      a.push(
        f("reference", "Reference"),
        f("contact", "Contact Name"),
        date("end", "Due Date"),
      );
      const specific: Record<string, string> = {
        Properties: "Property Address",
        "Site Tours": "Property",
        Bookings: "Unit Number",
        Leases: "Monthly Rent",
        Sites: "Site Address",
        Contractors: "Trade",
        Materials: "Quantity",
        "Site Inspections": "Inspector",
        "Change Orders": "Contract Number",
        Students: "Student ID",
        Courses: "Instructor",
        Admissions: "Programme",
        Enrolments: "Course",
        "Work Orders": "Production Line",
        "Production Batches": "Batch Number",
        Equipment: "Serial Number",
        "Quality Inspections": "Batch Number",
        "Maintenance Requests": "Equipment",
        Patients: "Patient ID",
        Appointments: "Practitioner",
        Referrals: "Provider",
        "Care Plans": "Coordinator",
        Portfolios: "Asset Class",
        "Loan Applications": "Loan Type",
        "Policy Reviews": "Policy Number",
        Claims: "Claim Type",
        Consignments: "Tracking Number",
        Fleet: "Vehicle Number",
        Routes: "Destination",
        Deliveries: "Delivery Address",
        "Freight Quotes": "Shipment Weight",
        Guests: "Guest ID",
        Reservations: "Room Type",
        Rooms: "Floor",
        Events: "Venue",
        "Guest Requests": "Room Number",
        Stores: "Location",
        Returns: "Reason",
        Shipments: "Tracking Number",
        "Loyalty Programs": "Tier",
        Subscriptions: "Plan",
        Licenses: "Product",
        "Support Tickets": "Priority",
        Renewals: "Contract",
        Deployments: "Environment",
        "Feature Requests": "Product Area",
        "SLA Agreements": "Response Target",
        "Customer Onboarding": "Milestone",
      };
      if (specific[t]) a.push(f("category", specific[t]));
    }
    if (contacts(t))
      a.push(f("email", "Email", "email"), f("phone", "Phone", "tel"));
    if (t === "Leads") a.push(f("source", "Lead Source"));
    if (labels[t])
      a.push(
        f(
          "source",
          labels[t],
          ["Social", "Documents"].includes(t) ? "url" : "text",
        ),
      );
    if (valued(t)) a.push(number("amount", "Value"));
    a.push(date("date", t === "Deals" ? "Closing date" : "Date"));
    if (scheduled(t)) a.push(f("time", "Time", "time"));
    if (!["Accounts", "Contacts"].includes(t)) a.push(status);
    parts[singular(t) + " Information"] = a;
  }
  parts["Description Information"] = [
    t === "Products" ? note : f("notes", "Notes", "textarea"),
  ];
  return parts;
}
export function getValue(r: Row, k: string) {
  if (Object.hasOwn(blankKeys, k)) return String(r[k as keyof Row] ?? "");
  return (
    r.details?.[k] ??
    (k === "active"
      ? r.status === "Discontinued"
        ? "false"
        : "true"
      : k === "taxable"
        ? "true"
        : "")
  );
}
const blankKeys = blank("Products");
export function putValue(r: Row, k: string, v: string): Row {
  if (Object.hasOwn(blankKeys, k))
    return { ...r, [k]: k === "amount" ? Number(v) : v };
  return { ...r, details: { ...r.details, [k]: v } };
}
export function validate(r: Row, fields: Field[]) {
  for (const { kind, key, label, choices } of fields) {
    const v = getValue(r, key);
    if (!v) {
      if (["name", "date", "time", "status"].includes(key))
        return label + " is required";
      continue;
    }
    if (
      v.length >
      (key === "lines" ? 100000 : ["notes", "terms"].includes(key) ? 5000 : 300)
    )
      return label + " is too long";
    if (
      kind === "number" &&
      (!Number.isFinite(+v) ||
        +v < 0 ||
        (["commission", "tax"].includes(key) && +v > 100))
    )
      return "Invalid " + label;
    if (kind === "select" && !choices.includes(v)) return "Invalid " + label;
    if (kind === "checkbox" && !["true", "false"].includes(v))
      return "Invalid " + label;
    if (
      kind === "date" &&
      (!/^\d{4}-\d\d-\d\d$/.test(v) ||
        isNaN(Date.parse(v)) ||
        new Date(v).toISOString().slice(0, 10) !== v)
    )
      return label + " must be YYYY-MM-DD";
    if (kind === "time" && !/^([01]\d|2[0-3]):[0-5]\d$/.test(v))
      return "Use HH:MM for time";
    if (kind === "email" && !/^[^\s@]+@[^\s@]+$/.test(v))
      return "Invalid email";
    if (kind === "url" && (!URL.canParse(v) || !/^https?:\/\//i.test(v)))
      return "Use an HTTP or HTTPS link";
  }
  if (r.type === "Purchase Orders") return orderError(r);
  const d = r.details;
  if (d?.end && d.end < r.date) return "End date precedes start date";
  if (r.type === "Campaigns" && !r.source) return "Type is required";
  if (
    r.type === "Products" &&
    d?.active !== undefined &&
    (d.active === "false") !== (r.status === "Discontinued")
  )
    return "Product Active conflicts with status";
  if (d?.salesStart && d.salesEnd && d.salesEnd < d.salesStart)
    return "Sales end date precedes start date";
  if (d?.supportStart && d.supportEnd && d.supportEnd < d.supportStart)
    return "Support end date precedes start date";
  return "";
}
