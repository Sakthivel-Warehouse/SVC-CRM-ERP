import { extras, options } from "./modules";
export const stages = [
  "Qualification",
  "Discovery",
  "Proposal",
  "Negotiation",
  "Closed Won",
  "Closed Lost",
];
export const types = [
  "Leads",
  "Contacts",
  "Accounts",
  "Deals",
  "Tasks",
  "Meetings",
  "Calls",
  ...extras,
];
export function day(n = 0, d = new Date()) {
  const a = new Date(d);
  a.setDate(a.getDate() + n);
  return [
    a.getFullYear(),
    String(a.getMonth() + 1).padStart(2, "0"),
    String(a.getDate()).padStart(2, "0"),
  ].join("-");
}
export function blank(type: string, date = day()) {
  return {
    type,
    id: String(crypto.randomUUID()),
    name: "",
    company: "",
    email: "",
    phone: "",
    status:
      options[type]?.[0] ??
      (type === "Deals" ? stages[0] : type === "Leads" ? "New" : "Open"),
    amount: 0,
    date,
    time: "10:00",
    notes: "",
    sample: false,
    source: type === "Leads" ? "Website" : "",
  };
}
export type Row = ReturnType<typeof blank> & {
  details?: Record<string, string>;
  image?: string;
};
export function seed() {
  const rows: Row[] = [];
  const companies = [
    "Nexora Tech",
    "BrightPath",
    "CloudScale",
    "Orbit Labs",
    "Pixel Studio",
    "Vertex Systems",
    "Greenline",
    "Nova Health",
    "Skybridge",
    "Finora",
  ];
  function add(type: string, name: string, i: number, fields: Partial<Row>) {
    rows.push({
      ...blank(type),
      name,
      company: companies[i % 10],
      sample: true,
      ...fields,
    });
  }
  const names = [
    "Aarav Sharma",
    "Priya Iyer",
    "Rahul Verma",
    "Sneha Reddy",
    "Arjun Nair",
    "Meera Shah",
    "Karan Rao",
    "Nisha Das",
    "Ravi Singh",
    "Ananya Roy",
  ];
  for (let i = 0; i < 100; i++) {
    const name =
      i < 10
        ? names[i]
        : [
            "Aditya",
            "Anjali",
            "Vikram",
            "Maya",
            "Kabir",
            "Diya",
            "Dev",
            "Kavya",
            "Rohan",
          ][Math.floor(i / 10) - 1] +
          " " +
          names[i % 10].split(" ")[1];
    add("Leads", name, i, {
      date: day(-Math.floor(i * 0.6)),
      status: ["New", "Contacted", "Qualified", "New", "Contacted"][i % 5],
      source: ["Website", "Referral", "LinkedIn", "Website", "Event"][i % 5],
      email: name.replace(" ", ".").toLowerCase() + "@example.com",
    });
  }
  companies.forEach((c, i) => {
    add("Accounts", c, i, {});
    add(
      "Contacts",
      [
        "Akash",
        "Anita",
        "Shiv",
        "Tara",
        "Jai",
        "Riya",
        "Anu",
        "Arya",
        "Kamal",
        "Divya",
      ][i] + " Kumar",
      i,
      {},
    );
  });
  [12, 9, 7, 4].forEach((n, j) => {
    for (let i = 0; i < n; i++)
      add(
        "Deals",
        companies[i % 10] +
          " • " +
          ["Website", "App", "Consulting", "Support"][j] +
          (i >= 10 ? " renewal" : ""),
        i,
        { status: stages[j], amount: 15000 + 2500 * i, date: day(2 + i + j) },
      );
  });
  [
    12, 21, 17, 32, 24, 35, 40, 31, 47, 37, 43, 56, 49, 62, 53, 72, 20, 16, 25,
    17, 31, 23, 29, 21, 34, 29, 38, 31, 45, 36, 42, 50,
  ].forEach((v, i) =>
    add("Deals", companies[i % 10] + " • Project " + (i + 1), i, {
      status: stages[4],
      amount: v * 1000,
      date: day(-29 + Math.round(((i % 16) * 29) / 15) - (i >= 16 ? 30 : 0)),
    }),
  );
  [
    "Follow up with Aarav",
    "Send proposal to BrightPath",
    "Review CloudScale contract",
    "Share revised estimate",
    "Confirm project timeline",
    "Call Priya",
  ].forEach((name, i) =>
    add("Tasks", name, i, {
      time: ["10:00", "11:30", "14:00", "16:30", "17:00", "18:00"][i],
    }),
  );
  add("Meetings", "Design review", 2, { date: day(1) });
  add("Calls", "Discovery call", 3, { date: day(2) });
  return rows;
}
