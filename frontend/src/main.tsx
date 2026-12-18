import { Education } from "./features/education/Education";
import { Records } from "./features/crm/Records";
import { Launcher, sectorIcons } from "./pages/Setup";
import type { Setup } from "../../shared/industry";
import "./styles/launch.css";
import { Editor } from "./features/crm/Editor";
import { Importer, download } from "./features/crm/Import";
import { Upload } from "lucide-react";

import { Tools, Navigation, Profile, applyTheme } from "./features/crm/Tools";
import { Connect } from "./components/Connect";
import {
  valued,
  scheduled,
  singular,
  labels as fieldLabels,
  options,
  contacts,
} from "../../shared/modules";
import {
  FileText,
  Megaphone,
  Package,
  Book,
  Receipt,
  ShoppingBag,
  ShoppingCart,
  ReceiptText,
  Truck,
  Ticket,
  Lightbulb,
  Inbox,
  Share2,
  MapPin,
  Briefcase,
  Layers,
  TrendingUp,
  ChartPie,
  Bot,
  Sparkles,
  Paperclip,
} from "lucide-react";

import Landing from "./pages/Landing";
import { LogOut } from "lucide-react";
const privateMode = location.hash === "#account";
const endpoint = privateMode ? "/api/private/data" : "/api/data";
const profileKey = privateMode ? "svcProfile" : "nameCRM";
import { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  Users,
  Contact,
  Building2,
  Handshake,
  ListChecks,
  CalendarDays,
  Phone,
  Settings,
  Search,
  Bell,
  ChevronDown,
  Plus,
  X,
  ArrowRight,
  PanelLeft,
  IndianRupee,
  Trophy,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CircleHelp,
  CalendarCheck,
  Trash2,
  Menu,
  CheckSquare,
  Columns3,
  List,
} from "lucide-react";
import "@fontsource-variable/inter";
import "./styles/style.css";
import "./styles/workspace.css";
import "./styles/records.css";
import { Analytics, Queue } from "./features/analytics/Analytics";
import { types, stages, day, blank, type Row } from "../../shared/data";
const baseIcons = [
  Users,
  Contact,
  Building2,
  Handshake,
  CheckSquare,
  CalendarCheck,
  Phone,
  FileText,
  Megaphone,
  Package,
  Book,
  Receipt,
  ShoppingBag,
  ShoppingCart,
  ReceiptText,
  Truck,
  Ticket,
  Lightbulb,
  Inbox,
  Share2,
  MapPin,
  Briefcase,
  Layers,
  LayoutDashboard,
  ChartNoAxesCombined,
  CalendarDays,
  TrendingUp,
  ChartPie,
  Bot,
  Sparkles,
  Paperclip,
  ListChecks,
];
const basePages = [
  ...types,
  "Dashboard",
  "Reports",
  "Calendar",
  "Forecasts",
  "Analytics",
  "Agents",
  "Vibe",
  "MCP",
  "Workqueue",
];
const short = (s: string) =>
  s
    .split(" ")
    .map((x) => x[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
const dateText = (s: string) =>
  new Date(s + "T12:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
const timeText = (s: string) =>
  new Date("2000-01-01T" + s).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
const colors = ["#167afb", "#ff922b", "#8058e8", "#13ad91", "#194999"];
const path = (v: number[], max: number, w: number, h: number) =>
  v
    .map((n, i) => {
      const x = w / (v.length - 1),
        y = (n: number) => h - (n * h) / max;
      return i
        ? "C" +
            [
              (i - 0.55) * x,
              y(v[i - 1]),
              (i - 0.45) * x,
              y(n),
              i * x,
              y(n),
            ].join(" ")
        : "M0 " + y(n);
    })
    .join(" ");
function Graph({
  sets,
  money,
  labels,
}: {
  sets: number[][];
  money: (v: number) => string;
  labels: string[];
}) {
  const [idx, hover] = useState(-1);
  const max = Math.max(4, Math.ceil(Math.max(...sets.flat()) / 4000) * 4000);
  return (
    <div
      className="plot"
      onMouseLeave={() => hover(-1)}
      onMouseMove={(e) =>
        hover(
          Math.round(
            ((e.clientX - e.currentTarget.getBoundingClientRect().left) /
              e.currentTarget.clientWidth) *
              (labels.length - 1),
          ),
        )
      }
    >
      {[4, 3, 2, 1, 0].map((n) => (
        <div className="gridline" key={n} style={{ top: (4 - n) * 25 + "%" }}>
          <span>{money((max * n) / 4)}</span>
        </div>
      ))}
      <svg viewBox="0 0 600 180" preserveAspectRatio="none">
        <defs>
          <linearGradient id="fade" x2="0" y2="1">
            <stop stopColor="#1685ff" stopOpacity=".26" />
            <stop offset="1" stopColor="#1685ff" stopOpacity=".01" />
          </linearGradient>
        </defs>
        <path
          d={path(sets[0], max, 600, 180) + " L600 180 H0Z"}
          fill="url(#fade)"
        />
        {sets.map((v, i) => (
          <path
            key={i}
            d={path(v, max, 600, 180)}
            stroke={colors[i]}
            strokeWidth={i ? 2 : 3}
            strokeDasharray={i ? "6 6" : ""}
            fill="none"
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      <div className="axis">
        {labels.map(
          (s, i) =>
            (i % 3 === 0 || i === labels.length - 1) && (
              <span
                key={i}
                style={{ left: (i * 100) / (labels.length - 1) + "%" }}
              >
                {s}
              </span>
            ),
        )}
      </div>
      {idx >= 0 && idx < labels.length && (
        <div
          className="tip"
          style={{ left: Math.min(72, (idx * 100) / labels.length) + "%" }}
        >
          {labels[idx]}
          {sets.map((v, i) => (
            <div key={i} style={{ color: colors[i] }}>
              {money(v[idx])}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
function App() {
  useEffect(() => {
    applyTheme();
    const mq = matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", applyTheme);
    return () => mq.removeEventListener("change", applyTheme);
  }, []);
  async function signout() {
    if (privateMode) await fetch("/api/private/logout", { method: "POST" });
    location.assign("/");
  }
  const [data, set] = useState<{
      companyName?: string;
      companyLogo?: string;
      campusMember?: boolean;
      _id?: string;
      setup?: Setup;
      rows: Row[];
      version: number;
    }>({
      rows: [],
      version: -1,
    }),
    [page, change] = useState("Dashboard"),
    [modal, show] = useState(""),
    [edit, E] = useState(blank("Leads")),
    [days, D] = useState(30),
    [q, Q] = useState(""),
    [filter, F] = useState(""),
    [sort, S] = useState("Newest"),
    [focus, B] = useState(false),
    [menu, M] = useState(false),
    [folder, setFolder] = useState(""),
    [month, A] = useState(new Date()),
    [busy, U] = useState(false),
    [name, N] = useState(localStorage[profileKey] || "Sakthivel"),
    [currency, C] = useState(localStorage.curCRM || "INR"),
    [error, err] = useState(""),
    [convert, V] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    fetch(endpoint)
      .then((r) => {
        if (r.status === 401) location.replace("/?signin");
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(set)
      .catch(() => err("Cannot load workspace. Check the server and reload."));
    function keys(e: KeyboardEvent) {
      if (e.key === "Escape") {
        show("");
        search.current?.blur();
        M(false);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        search.current?.focus();
      }
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, []);
  const { version } = data;
  const hidden = data.setup?.hidden || [];
  const rows = data.rows.filter((r) => !hidden.includes(r.type));
  const [education, edu] = useState(
    privateMode && location.search.includes("education"),
  );
  const [setupOpen, setSetupOpen] = useState(location.search === "?setup");
  const SectorIcon = sectorIcons[data.setup?.industry || ""] || LayoutDashboard;
  const enabled = data.setup?.modules || [],
    recordTypes = [...types.filter((t) => !hidden.includes(t)), ...enabled],
    pages = [...basePages, ...enabled],
    icons = [...baseIcons, ...enabled.map(() => SectorIcon)];
  async function save(visible: Row[], again?: string, setup = data.setup) {
    const rows = [
      ...visible,
      ...data.rows.filter((r) => hidden.includes(r.type)),
    ];
    U(true);
    try {
      const r = await fetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows, version, setup }),
      });
      if (!r.ok)
        throw Error(
          r.status === 409
            ? "Workspace changed in another tab. Reload before editing."
            : r.status === 413
              ? "Workspace exceeds the request size limit. Reduce the import or image size."
              : "Save failed. Check field lengths and connection.",
        );
      set({ ...data, rows, setup, version: version + 1 });
      if (setupOpen || (!data.setup && privateMode)) {
        history.replaceState(null, "", location.pathname + location.hash);
        setSetupOpen(false);
        go("Dashboard");
      }
      if (again) open(blank(again), true);
      else show("");
      err("");
    } catch (e) {
      err(String(e));
    } finally {
      U(false);
    }
  }
  function go(p: string, f = "") {
    if (hidden.includes(p)) {
      setSetupOpen(true);
      return;
    }
    if (
      modal === "record" &&
      !confirm("Leave this form and discard unsaved changes?")
    )
      return;
    change(p);
    setFolder("");
    F(f);
    S("Newest");
    show("");
    Q("");
    M(false);
    window.scrollTo(0, 0);
  }
  function open(r: Row, reset = false) {
    if (hidden.includes(r.type)) {
      setSetupOpen(true);
      return;
    }
    if (
      !reset &&
      modal === "record" &&
      !confirm("Leave this form and discard unsaved changes?")
    )
      return;
    E(r);
    V(false);
    show("record");
    Q("");
  }
  const group = (s: string) => rows.filter((r) => r.type === s);
  const money = (n: number) =>
    (({ INR: "₹", USD: "$", EUR: "€", GBP: "£" })[currency as string] || "") +
    n.toLocaleString(currency === "INR" ? "en-IN" : "en-US");
  const compact = (n: number) => (n >= 1000 ? money(n / 1000) + "k" : money(n));
  const deals = group("Deals"),
    leads = group("Leads"),
    active = deals.filter((r) => stages.indexOf(r.status) < 4);
  const period = (a: Row[], p = 0) =>
    a.filter(
      (r) => r.date >= day(1 - days * (1 + p)) && r.date <= day(-days * p),
    );
  const sum = (a: Row[]) => a.reduce((v, r) => v + r.amount, 0);
  const won = deals.filter((r) => r.status === stages[4]);
  const buckets = days === 7 ? 7 : 16;
  const labels = Array.from({ length: buckets }, (_, i) =>
    dateText(day(1 - days + Math.round((i * (days - 1)) / (buckets - 1)))),
  );
  const sets = [0, 1].map((p) => {
    const result = labels.map(() => 0);
    period(won, p).forEach((r) => {
      const offset =
        (Date.parse(day(-days * p)) - Date.parse(r.date)) / 86400000;
      result[buckets - 1 - Math.round((offset * (buckets - 1)) / (days - 1))] +=
        r.amount;
    });
    return result;
  });
  const tasks = group("Tasks")
    .filter((r) => r.date === day())
    .sort((a, b) => a.time.localeCompare(b.time));
  const pending = rows.filter(
    (r) => scheduled(r.type) && r.status === "Open" && r.date <= day(),
  );

  const statuses = (t: string) =>
    options[t] ||
    (t === "Deals"
      ? stages
      : t === "Leads"
        ? ["New", "Contacted", "Qualified", "Unqualified", "Converted"]
        : ["Open", "Completed"]);
  const list = group(page)
    .filter(
      (r) =>
        !filter ||
        (filter === "Open deals"
          ? active.includes(r)
          : filter === "Period leads"
            ? period(leads).includes(r)
            : filter === "Period wins"
              ? period(won).includes(r)
              : r.status === filter),
    )
    .sort((a, b) =>
      sort === "Name"
        ? a.name.localeCompare(b.name)
        : sort === "Amount"
          ? b.amount - a.amount
          : sort === "Date"
            ? a.date.localeCompare(b.date)
            : 0,
    );
  const matches = rows
    .filter((r) => recordTypes.includes(r.type))
    .filter((r) =>
      [r.name, r.company, r.email, r.phone]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
    )
    .slice(0, 8);
  const home = page === "Dashboard" || page === "Reports";
  const nav = (title: string) => {
    const i = pages.indexOf(title);
    const Icon = icons[i];
    return (
      <button
        key={i}
        className={pages[i] === page ? "selected" : ""}
        onClick={() => go(pages[i])}
      >
        <Icon />
        {pages[i]}
        {i === 4 && !!pending.filter((r) => r.type === "Tasks").length && (
          <small aria-hidden="true">
            {pending.filter((r) => r.type === "Tasks").length}
          </small>
        )}
      </button>
    );
  };
  const badge = (r: Row) => (
    <span className={"badge " + r.status.split(" ").join("")}>{r.status}</span>
  );
  const person = (r: Row, i: number) => (
    <span className="flex items-center gap-3">
      {r.image ? (
        <img className="avatar object-cover" alt="" src={r.image} />
      ) : (
        <b className={"avatar c" + (i % 5)}>{short(r.name)}</b>
      )}
      {r.name}
    </span>
  );
  function table(a: Row[], recent = false) {
    return (
      <div className="overflow-auto">
        <table>
          <thead>
            <tr>
              <th>
                {recent
                  ? "Lead name"
                  : page === "Purchase Orders"
                    ? "Subject"
                    : "Name"}
              </th>
              {page === "Purchase Orders" && <th>PO Number</th>}
              <th>
                {["Products", "Purchase Orders"].includes(page)
                  ? "Vendor"
                  : "Company"}
              </th>
              {page === "Products" && (
                <>
                  <th>Product Code</th>
                  <th>In stock</th>
                </>
              )}
              {!recent && (
                <th>
                  {valued(page)
                    ? "Value"
                    : scheduled(page)
                      ? "Time"
                      : contacts(page)
                        ? "Email"
                        : fieldLabels[page]}
                </th>
              )}
              <th>Status</th>
              <th>{page === "Deals" ? "Closing date" : "Date"}</th>
            </tr>
          </thead>
          <tbody>
            {a.map((r, i) => (
              <tr key={r.id} onClick={() => open(r)}>
                <td>
                  <button>{person(r, i)}</button>
                </td>
                {page === "Purchase Orders" && <td>{r.source || "—"}</td>}
                <td>{r.company || "—"}</td>
                {page === "Products" && (
                  <>
                    <td>{r.source || "—"}</td>
                    <td>{r.details?.stock || "—"}</td>
                  </>
                )}
                {!recent && (
                  <td>
                    {valued(page)
                      ? money(r.amount)
                      : scheduled(page)
                        ? timeText(r.time)
                        : (contacts(page) ? r.email : r.source) || "—"}
                  </td>
                )}
                <td>{badge(r)}</td>
                <td>
                  {dateText(r.date)}
                  {!recent && " " + r.date.slice(0, 4)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!a.length && <p>No records to show</p>}
      </div>
    );
  }
  const empty =
    page !== "Documents" && recordTypes.includes(page) && !group(page).length;
  const existing = rows.some((r) => r.id === edit.id);
  function submit() {
    if (convert) {
      const next = rows.map((r) =>
        r.id === edit.id ? { ...edit, status: "Converted" } : r,
      );
      if (
        !edit.email ||
        !group("Contacts").some(
          (r) => r.email.toLowerCase() === edit.email.toLowerCase(),
        )
      )
        next.unshift({
          ...edit,
          type: "Contacts",
          id: crypto.randomUUID(),
          status: "Open",
        });
      if (
        edit.company &&
        !group("Accounts").some(
          (r) => r.name.toLowerCase() === edit.company.toLowerCase(),
        )
      )
        next.unshift({
          ...blank("Accounts"),
          name: edit.company,
          company: edit.company,
        });
      next.unshift({
        ...blank("Deals"),
        company: edit.company,
        name: (edit.company || edit.name) + " opportunity",
        amount: edit.amount,
        date: day(30),
      });
      save(next);
    }
  }
  const action = (s: string, p: string) =>
    hidden.includes(p) ? null : (
      <button className="link" onClick={() => go(p)}>
        {s}
        <ArrowRight size={15} />
      </button>
    );
  const range = (
    <div className="range">
      <CalendarDays size={16} />
      Last {days} days
      <ChevronDown size={15} />
      <select
        aria-label="Date range"
        value={days}
        onChange={(e) => D(+e.target.value)}
      >
        {[7, 30, 90].map((n) => (
          <option key={n} value={n}>
            Last {n} days
          </option>
        ))}
      </select>
    </div>
  );
  if (version < 0) return <p>{error || "Opening SVC CRM…"}</p>;
  if (education || data.campusMember)
    return (
      <Education
        signout={signout}
        exit={
          data.campusMember
            ? undefined
            : () => {
                history.replaceState(null, "", "/#account");
                edu(false);
              }
        }
      />
    );
  if (setupOpen || (privateMode && !data.setup))
    return (
      <Launcher
        current={data.setup}
        launch={(s) => save(rows, undefined, s)}
        busy={busy}
        error={error}
        cancel={() => {
          if (privateMode && !data.setup) location.assign("/");
          else {
            history.replaceState(null, "", location.pathname + location.hash);
            setSetupOpen(false);
          }
        }}
      />
    );
  return (
    <>
      {menu && <div className="shade lg:hidden" onClick={() => M(false)} />}
      <aside className={menu ? "toggle" : ""}>
        <div className="brand">
          <div className="logo">
            <a href="/" title="SVC CRM home">
              <img alt="SVC" src="/logo.png" />
            </a>
          </div>
          <div>
            SVC <span>CRM</span>
            <div>SiliconValley Corporation</div>
          </div>
        </div>
        <button
          title="Change CRM setup"
          onClick={() => {
            M(false);
            setSetupOpen(true);
          }}
        >
          <Settings />
          {data.setup?.industry || "Default CRM"} <ChevronDown />
        </button>
        {data.setup?.industry === "Education" && (
          <button
            onClick={() =>
              privateMode ? edu(true) : location.assign("/?signin&education")
            }
          >
            Education portal
          </button>
        )}
        <Navigation
          hidden={hidden}
          enabled={enabled}
          industry={data.setup?.industry || ""}
          page={page}
          nav={nav}
          add={(t) => {
            M(false);
            open(blank(t));
          }}
        />
        <section className="mt-auto border-t border-white/15">
          <button onClick={() => show("Settings")}>
            <Settings />
            Settings
          </button>
          <button onClick={() => show("Quick guide")}>
            <CircleHelp />
            Help & support
          </button>
        </section>
        <button
          onClick={async () => {
            if (privateMode)
              await fetch("/api/private/logout", { method: "POST" });
            location.assign("/");
          }}
        >
          <LogOut />
          {privateMode ? "Sign out" : "SVC home"}
        </button>
      </aside>
      <main className={menu ? "wide" : ""}>
        <header>
          {modal === "record" && !convert && (
            <strong className="hidden lg:block">{edit.type}</strong>
          )}
          <button aria-label="Toggle navigation" onClick={() => M(!menu)}>
            <PanelLeft />
          </button>
          <div className="search">
            <Search size={18} />
            <input
              ref={search}
              placeholder="Search records..."
              value={q}
              onFocus={() => B(true)}
              onBlur={() => setTimeout(() => B(false), 160)}
              onChange={(e) => Q(e.target.value)}
            />
            <kbd>Ctrl K</kbd>
            {focus && (
              <article className="results">
                {matches.map((r) => (
                  <button key={r.id} onClick={() => open(r)}>
                    {r.name}
                    <small>{r.type}</small>
                  </button>
                ))}
                {!matches.length && <p>No matches</p>}
              </article>
            )}
          </div>
          <button
            title="Notifications"
            className="ml-auto relative"
            onClick={() => show("Due activities")}
          >
            <Bell />
            {!!pending.length && <i />}
          </button>
          <button title="Settings" onClick={() => show("Settings")}>
            <Settings />
          </button>
          <button
            aria-label="Open profile"
            className="profile"
            onClick={() => show("Profile")}
          >
            {data.companyLogo ? (
              <img
                className="companyAvatar"
                src={data.companyLogo}
                alt="Company logo"
              />
            ) : (
              <b className="avatar">{short(data.companyName || name)}</b>
            )}
            <div className={data.companyName ? "companyIdentity" : ""}>
              <span title={data.companyName || name}>
                {data.companyName || name}
              </span>
              <small>Administrator</small>
            </div>
            <ChevronDown size={15} />
          </button>
        </header>
        <div className="content">
          <div className="flex items-center flex-wrap gap-3 mb-6">
            <h1 className="mr-auto">
              {page === "Dashboard"
                ? data.setup?.industry
                  ? data.setup.industry + " overview"
                  : "Sales overview"
                : page}
            </h1>
            {home && range}
            {recordTypes.includes(page) && !empty && (
              <button className="secondary" onClick={() => show("Import")}>
                <Upload />
                Import
              </button>
            )}
            {!empty && (
              <button
                className="primary"
                onClick={() =>
                  recordTypes.includes(page)
                    ? open(
                        page === "Documents"
                          ? {
                              ...blank(page),
                              details: { folder: folder || "SVC CRM" },
                            }
                          : blank(page),
                      )
                    : show("Quick create")
                }
              >
                <Plus size={18} />
                {recordTypes.includes(page)
                  ? "Create " + singular(page)
                  : "Quick create"}
                {!recordTypes.includes(page) && <ChevronDown size={15} />}
              </button>
            )}
          </div>
          {page === "Dashboard" && data.setup?.industry === "Education" && (
            <article className="eduEntry">
              <b>Departments · Marks · Fees · Assessments · Study material</b>
              <button
                className="primary"
                onClick={() =>
                  privateMode
                    ? edu(true)
                    : location.assign("/?signin&education")
                }
              >
                {privateMode
                  ? "Open Education portal"
                  : "Sign in for Education"}
              </button>
            </article>
          )}{" "}
          {page === "Dashboard" && data.setup?.industry && (
            <article className="sectorHome">
              <div>
                <SectorIcon />
                <strong>{data.setup.industry} CRM</strong>
                <button onClick={() => setSetupOpen(true)}>Change setup</button>
              </div>
              <section>
                {enabled.map((t) => (
                  <button key={t} onClick={() => go(t)}>
                    <span>{t}</span>
                    <b>{group(t).length}</b>
                  </button>
                ))}
              </section>
            </article>
          )}
          {page === "Analytics" ? (
            <Analytics
              rows={rows}
              money={money}
              workspace={data._id || "solo"}
              refresh={async () => {
                const r = await fetch(endpoint);
                if (!r.ok) throw Error();
                const next = await r.json();
                if (next._id !== data._id) throw Error();
                set(next);
              }}
            />
          ) : page === "Workqueue" ? (
            <Queue
              rows={rows}
              open={open}
              complete={(r) => {
                if (!busy)
                  save(
                    rows.map((x) =>
                      x === r ? { ...r, status: "Completed" } : x,
                    ),
                  );
              }}
            />
          ) : ["Forecasts", "Agents", "Vibe", "MCP"].includes(page) ? (
            <Tools
              page={page}
              rows={rows}
              open={open}
              money={money}
              privateMode={privateMode}
            />
          ) : home ? (
            <>
              <div className="metrics">
                {["Total leads", "Open deals", "Pipeline value", "Revenue"].map(
                  (title, i) => {
                    const Icon = [Users, Handshake, Target, Trophy][i];
                    const val = [
                      period(leads).length,
                      active.length,
                      sum(active),
                      sum(period(won)),
                    ][i];
                    const prev = [
                      period(leads, 1).length,
                      0,
                      0,
                      sum(period(won, 1)),
                    ][i];
                    if (hidden.includes(i ? "Deals" : "Leads")) return null;
                    const color = colors[[0, 2, 1, 3][i]];
                    return (
                      <article
                        key={i}
                        onClick={() =>
                          go(
                            i ? "Deals" : "Leads",
                            [
                              "Period leads",
                              "Open deals",
                              "Open deals",
                              "Period wins",
                            ][i],
                          )
                        }
                      >
                        <div className="flex items-center gap-3">
                          <b style={{ background: color + "18", color }}>
                            <Icon size={20} />
                          </b>
                          {title}
                        </div>
                        <strong>{i > 1 ? money(val) : val}</strong>
                        <small>
                          {prev && val === prev ? (
                            "Same as previous period"
                          ) : prev ? (
                            <>
                              <em className={prev > val ? "negative" : ""}>
                                {prev > val ? (
                                  <ArrowDownRight />
                                ) : (
                                  <ArrowUpRight />
                                )}
                                {Math.abs((100 * (val - prev)) / prev).toFixed(
                                  1,
                                )}
                                %
                              </em>{" "}
                              vs previous period
                            </>
                          ) : (
                            [
                              "In selected period",
                              "Across all stages",
                              "Total open value",
                              "Closed won",
                            ][i]
                          )}
                        </small>
                      </article>
                    );
                  },
                )}
              </div>
              <div className="panels">
                <article>
                  <h2>Revenue overview</h2>
                  <div className="legend">
                    <span />
                    Current period
                    <span />
                    Previous period
                  </div>
                  <Graph sets={sets} labels={labels} money={compact} />
                </article>
                <article>
                  <h2>Sales pipeline{action("View deals", "Deals")}</h2>
                  <div className="pipeline">
                    {stages.slice(0, 4).map((s, i) => {
                      const a = active.filter((r) => r.status === s);
                      return (
                        <button key={s} onClick={() => go("Deals", s)}>
                          <div>
                            {s} <small>{a.length}</small>
                            <b>{money(sum(a))}</b>
                          </div>
                          <div>
                            <div
                              style={{
                                background: colors[[0, 2, 1, 3][i]],
                                width:
                                  (100 * a.length) /
                                    Math.max(
                                      1,
                                      ...stages
                                        .slice(0, 4)
                                        .map(
                                          (s) =>
                                            active.filter((r) => r.status === s)
                                              .length,
                                        ),
                                    ) +
                                  "%",
                              }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </article>
                {page === "Dashboard" ? (
                  <>
                    <article>
                      <h2>Recent leads{action("View all", "Leads")}</h2>
                      {table(leads.slice(0, 5), true)}
                    </article>
                    <article>
                      <h2>Today's tasks{action("View all", "Tasks")}</h2>
                      {tasks.map((r) => (
                        <div className="task" key={r.id}>
                          <input
                            aria-label={"Complete " + r.name}
                            type="checkbox"
                            disabled={busy}
                            checked={r.status === "Completed"}
                            onChange={() =>
                              save(
                                rows.map((x) =>
                                  x === r
                                    ? {
                                        ...r,
                                        status:
                                          r.status === "Open"
                                            ? "Completed"
                                            : "Open",
                                      }
                                    : x,
                                ),
                              )
                            }
                          />
                          <button onClick={() => open(r)}>{r.name}</button>
                          <small>
                            <Clock3 size={13} />
                            {timeText(r.time)}
                          </small>
                        </div>
                      ))}
                      {!tasks.length && <p>No tasks due today</p>}
                    </article>
                  </>
                ) : (
                  <article>
                    <h2>Leads by source</h2>
                    {Array.from(
                      new Set(period(leads).map((r) => r.source)),
                    ).map((s) => (
                      <div className="task justify-between" key={s}>
                        {s}
                        <b>
                          {period(leads).filter((r) => r.source === s).length}
                        </b>
                      </div>
                    ))}
                    <p>
                      {
                        period(leads).filter((r) => r.status === "Converted")
                          .length
                      }{" "}
                      converted leads
                    </p>
                  </article>
                )}
              </div>
            </>
          ) : page === "Calendar" ? (
            <article className="overflow-auto">
              <h2>
                {month.toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
                <div className="flex gap-4">
                  <button
                    onClick={() =>
                      A(new Date(month.getFullYear(), month.getMonth() - 1, 1))
                    }
                  >
                    <ChevronLeft />
                  </button>
                  <button onClick={() => A(new Date())}>Today</button>
                  <button
                    onClick={() =>
                      A(new Date(month.getFullYear(), month.getMonth() + 1, 1))
                    }
                  >
                    <ChevronRight />
                  </button>
                </div>
              </h2>
              <div className="calendar">
                {"Sun Mon Tue Wed Thu Fri Sat".split(" ").map((d) => (
                  <b key={d}>{d}</b>
                ))}
                {Array.from({ length: 42 }, (_, i) => {
                  const first = new Date(
                      month.getFullYear(),
                      month.getMonth(),
                      1,
                    ),
                    date = day(i - first.getDay(), first);
                  return (
                    <div
                      key={date}
                      className={
                        date === day()
                          ? "today"
                          : date.slice(0, 7) !== day(0, first).slice(0, 7)
                            ? "opacity-50"
                            : ""
                      }
                    >
                      <button
                        disabled={hidden.includes("Meetings")}
                        onClick={() => open(blank("Meetings", date))}
                      >
                        {+date.slice(-2)} {!hidden.includes("Meetings") && "+"}
                      </button>
                      {rows
                        .filter((r) => r.date === date && scheduled(r.type))
                        .map((r) => (
                          <button key={r.id} onClick={() => open(r)}>
                            {r.time} {r.name}
                          </button>
                        ))}
                    </div>
                  );
                })}
              </div>
            </article>
          ) : page === "Documents" ||
            (!empty &&
              [
                ...types.slice(0, 7),
                "Campaigns",
                "Projects",
                ...enabled,
              ].includes(page)) ? (
            <Records
              key={page}
              page={page}
              workspace={data._id || "solo"}
              rows={list}
              open={open}
              money={money}
              filter={filter}
              clear={() => F("")}
              folder={folder}
              setFolder={setFolder}
              move={(id, status) =>
                save(rows.map((r) => (r.id === id ? { ...r, status } : r)))
              }
            />
          ) : empty ? (
            <article className="emptyModule">
              <div>
                {(() => {
                  const Icon = icons[pages.indexOf(page)];
                  return <Icon size={32} />;
                })()}
                <h2>
                  {page === "Campaigns"
                    ? "Plan Campaigns"
                    : page === "Projects"
                      ? "Connect sales and projects"
                      : page === "Documents"
                        ? "My Folders · SVC CRM"
                        : "List out " + page}
                </h2>
                <p>
                  {page === "Projects"
                    ? "Connect a deal to a project, assign an owner and track milestones through delivery."
                    : page === "Documents"
                      ? "Organize document links in personal and team folders."
                      : page === "Products"
                        ? "Manage the goods and services you sell or purchase, from pricing to stock levels."
                        : "Create your first " +
                          singular(page).toLowerCase() +
                          " or bring existing records into SVC CRM from a CSV file."}
                </p>
                <div className="flex gap-3">
                  <button
                    className="primary"
                    onClick={() =>
                      open(
                        page === "Documents"
                          ? {
                              ...blank(page),
                              details: { folder: folder || "SVC CRM" },
                            }
                          : blank(page),
                      )
                    }
                  >
                    <Plus />
                    Create
                  </button>
                  <button className="secondary" onClick={() => show("Import")}>
                    <Upload />
                    Import
                  </button>
                </div>
                {page === "Social" && <Connect />}
              </div>
            </article>
          ) : (
            <article>
              {page === "Social" && <Connect />}
              <div className="toolbar">
                <strong>{list.length} records</strong>
                <select value={filter} onChange={(e) => F(e.target.value)}>
                  <option value="">All statuses</option>
                  {page === "Deals" && (
                    <>
                      <option>Open deals</option>
                      <option value="Period wins">
                        Won in last {days} days
                      </option>
                    </>
                  )}
                  {page === "Leads" && (
                    <option value="Period leads">Last {days} days</option>
                  )}
                  {statuses(page).map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <select value={sort} onChange={(e) => S(e.target.value)}>
                  {[
                    "Newest",
                    "Name",
                    "Date",
                    ...(valued(page) ? ["Amount"] : []),
                  ].map((s) => (
                    <option value={s} key={s}>
                      Sort by {s.toLowerCase()}
                    </option>
                  ))}
                </select>
                <button
                  className="ml-auto"
                  onClick={() => {
                    download(page, list);
                  }}
                >
                  <Download />
                  Export
                </button>
              </div>
              {table(list)}
            </article>
          )}
        </div>
      </main>
      {modal === "record" && !convert ? (
        <Editor
          workspace={data._id || "solo"}
          key={edit.id}
          rows={rows}
          initial={edit}
          name={name}
          currency={currency}
          busy={busy}
          close={() => show("")}
          remove={() => show("Delete record?")}
          convert={(r) => {
            E(r);
            V(true);
          }}
          commit={(r, again) => {
            F("");
            save(
              existing
                ? rows.map((x) => (x.id === r.id ? r : x))
                : [r, ...rows],
              again ? r.type : undefined,
            );
          }}
        />
      ) : modal === "Import" ? (
        <div className="shade">
          <Importer
            owner={name}
            type={page}
            rows={rows}
            busy={busy}
            close={() => show("")}
            commit={(a) => {
              F("");
              save([...a, ...rows]);
            }}
          />
        </div>
      ) : (
        modal && (
          <div
            className="shade"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) show("");
            }}
          >
            <article
              role="dialog"
              className={
                modal === "Profile" ? "dialog profileDrawer" : "dialog"
              }
            >
              {modal !== "Profile" && (
                <h2>
                  {modal === "record"
                    ? convert
                      ? "Convert lead"
                      : (existing ? "Edit " : "Add ") + singular(edit.type)
                    : modal}
                  <button onClick={() => show("")}>
                    <X />
                  </button>
                </h2>
              )}
              {modal === "Profile" ? (
                <Profile
                  id={data._id || "solo"}
                  name={name}
                  show={show}
                  signout={signout}
                  privateMode={privateMode}
                />
              ) : modal === "record" ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submit();
                  }}
                >
                  <p>
                    Create a contact for {edit.name}, reuse or create the
                    company account and open a deal closing in 30 days.
                  </p>
                  <label>
                    Deal value
                    <input
                      required
                      type="number"
                      min="0"
                      step="any"
                      value={edit.amount}
                      onChange={(e) => E({ ...edit, amount: +e.target.value })}
                    />
                  </label>
                  <footer>
                    <button type="button" onClick={() => V(false)}>
                      Cancel
                    </button>
                    <button className="primary" disabled={busy}>
                      Convert
                    </button>
                  </footer>
                </form>
              ) : modal === "Quick create" ? (
                <div className="grid grid-cols-2 gap-2 p-5">
                  {recordTypes.map((t, i) => {
                    const Icon = icons[pages.indexOf(t)];
                    return (
                      <button
                        key={t}
                        className="flex items-center gap-3 p-3 hover:bg-blue-50 rounded-lg"
                        onClick={() => open(blank(t))}
                      >
                        <Icon />
                        {singular(t)}
                      </button>
                    );
                  })}
                </div>
              ) : modal === "Settings" ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    N(
                      (localStorage[profileKey] = String(f.get("name")).trim()),
                    );
                    C((localStorage.curCRM = String(f.get("currency"))));
                    show("");
                  }}
                >
                  <label>
                    Display name
                    <input
                      name="name"
                      required
                      pattern=".*\S.*"
                      defaultValue={name}
                    />
                  </label>
                  <label>
                    Currency (display only)
                    <select name="currency" defaultValue={currency}>
                      {["INR", "USD", "EUR", "GBP"].map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                  <footer>
                    {rows.some((r) => r.sample) && (
                      <button
                        type="button"
                        className="mr-auto text-red-600"
                        onClick={() => show("Remove sample records?")}
                      >
                        Remove sample records
                      </button>
                    )}
                    <button className="primary">Save</button>
                  </footer>
                </form>
              ) : modal.endsWith("?") ? (
                <div className="p-6">
                  This permanently deletes{" "}
                  {modal.startsWith("Remove")
                    ? "all sample records, including any edits to them"
                    : edit.name}
                  .
                  <footer>
                    <button onClick={() => show("")}>Cancel</button>
                    <button
                      disabled={busy}
                      className="primary"
                      onClick={() =>
                        save(
                          rows.filter((r) =>
                            modal.startsWith("Remove")
                              ? !r.sample
                              : r.id !== edit.id,
                          ),
                        )
                      }
                    >
                      Confirm deletion
                    </button>
                  </footer>
                </div>
              ) : modal === "Due activities" ? (
                <div className="p-5">
                  {pending.map((r) => (
                    <button
                      className="task w-full justify-between"
                      key={r.id}
                      onClick={() => open(r)}
                    >
                      {r.name}
                      <small>
                        {dateText(r.date)} · {timeText(r.time)}
                      </small>
                    </button>
                  ))}
                  {!pending.length && <p>You're all caught up.</p>}
                </div>
              ) : (
                <div className="p-6 leading-7">
                  <Connect />
                  Use Quick create to add a lead. Open the saved lead and choose
                  Convert lead to start a deal. Drag deals between stages on the
                  Deals board. Add tasks, meetings and calls to your calendar.
                  Use Settings to clear the example records. Export each list
                  before deleting data.
                </div>
              )}
            </article>
          </div>
        )
      )}
      {error && (
        <button
          className="fixed bottom-4 right-4 z-50 bg-red-800 text-white p-4"
          onClick={() => err("")}
        >
          {error} ×
        </button>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  privateMode ||
    (["localhost", "127.0.0.1"].includes(location.hostname) &&
      location.hash === "#workspace") ? (
    <App />
  ) : (
    <Landing />
  ),
);
