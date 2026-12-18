import { useRef, useState, useEffect, type ReactNode } from "react";
import {
  Copy,
  X,
  Clock3,
  Building2,
  Rocket,
  Check,
  MessageCircle,
  Headphones,
  Mail,
  Users,
  PlayCircle,
  ChevronDown,
  Folder,
  Search,
  Plus,
  Sun,
  Moon,
  Monitor,
  ArrowRight,
  BookOpen,
  Settings,
  LogOut,
} from "lucide-react";
import { groups, forecasts } from "../../../../shared/modules";
import { links } from "../../components/Connect";
import { blank, day, type Row } from "../../../../shared/data";
export function Navigation({
  hidden,
  enabled,
  industry,
  page,
  nav,
  add,
}: {
  page: string;
  hidden: string[];
  enabled: string[];
  industry: string;
  nav: (s: string) => ReactNode;
  add: (t: string) => void;
}) {
  const [q, Q] = useState(""),
    [expanded, E] = useState(["Sales", "Activities"]);
  const match = (s: string) => s.toLowerCase().includes(q.toLowerCase().trim());
  useEffect(() => {
    Q("");
    const key = Object.keys(groups).find((k) => groups[k].includes(page));
    if (key) E((a) => Array.from(new Set([...a, key])));
  }, [page]);
  return (
    <div className="modules">
      {[
        "Dashboard",
        "Workqueue",
        "Reports",
        "Analytics",
        "Calendar",
        "Agents",
        "Vibe",
        "MCP",
      ]
        .filter(match)
        .map(nav)}
      <h4>{industry || "Modules"}</h4>
      <div className="moduleSearch">
        <Search size={15} />
        <input
          aria-label="Find a module"
          placeholder="Search modules"
          value={q}
          onChange={(e) => Q(e.target.value)}
        />
      </div>
      {enabled.filter(match).map(nav)}
      {!industry &&
        [
          "Leads",
          "Contacts",
          "Accounts",
          "Deals",
          "Tasks",
          "Meetings",
          "Calls",
          "Campaigns",
          "Documents",
          "Visits",
          "Projects",
        ]
          .filter(match)
          .map(nav)}
      {Object.entries(
        industry
          ? groups
          : {
              Inventory: groups.Inventory,
              Support: groups.Support,
              Integrations: ["SalesInbox", "Social"],
            },
      ).map(([key, items]) => {
        const visible = items.filter(
            (s) =>
              !hidden.includes(s === "Forecasts" ? "Deals" : s) &&
              (match(key) || match(s)),
          ),
          shown = !!q || expanded.includes(key);
        return visible.length ? (
          <div className="modGroup" key={key}>
            <div>
              <button
                aria-expanded={shown}
                onClick={() => {
                  Q("");
                  E(
                    shown
                      ? expanded.filter((x) => x !== key)
                      : [...expanded, key],
                  );
                }}
              >
                <Folder />
                {key}
                <ChevronDown
                  className={shown ? "rotate-180 ml-auto" : "ml-auto"}
                />
              </button>
              <button
                title={"Add to " + key}
                onClick={() =>
                  add(visible[0] === "Forecasts" ? "Deals" : visible[0])
                }
              >
                <Plus />
              </button>
            </div>
            {shown && visible.map(nav)}
          </div>
        ) : null;
      })}
      {(industry ? ["Services", "Projects"] : ["Services", "Forecasts"])
        .filter(match)
        .map(nav)}
      {q &&
        ![
          ...enabled,
          ...Object.keys(groups),
          ...Object.values(groups).flat(),
          "Dashboard",
          "Workqueue",
          "Reports",
          "Analytics",
          "Calendar",
          "Agents",
          "Vibe",
          "MCP",
          "Services",
          "Projects",
        ].some(match) && <p>No matching modules</p>}
    </div>
  );
}
const palette: Record<string, string> = {
  Navy: "#00367b",
  Teal: "#006f79",
  Green: "#337339",
  Olive: "#65730b",
  Gold: "#926000",
  Orange: "#a64704",
  Red: "#b32937",
  Berry: "#9e3262",
  Plum: "#633060",
  Violet: "#6640aa",
  Blue: "#096fe9",
  Ocean: "#006691",
  Coffee: "#644733",
};
export function Profile({
  name,
  show,
  signout,
  privateMode,
  id,
}: {
  name: string;
  show: (s: string) => void;
  signout: () => void;
  privateMode: boolean;
  id: string;
}) {
  const key = "svcGuide:" + id;
  const [mode, update] = useState(localStorage.svcMode || "Day"),
    [color, choose] = useState(localStorage.svcTheme || palette.Blue),
    [tone, tint] = useState(localStorage.svcTone || "Dark"),
    [guide, G] = useState(!localStorage[key]),
    [plans, P] = useState(false),
    [copied, C] = useState(false);
  const uid = privateMode
    ? "SVC-" + id.slice(0, 12).toUpperCase()
    : "SVC-LOCAL";
  const email = "mailto:" + links.Email + "?subject=";
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const last = document.activeElement;
    close.current?.focus();
    return () => {
      if (last instanceof HTMLElement) last.focus();
    };
  }, []);
  return (
    <>
      <div className="accountScroll">
        <div className="accountTop">
          <button
            ref={close}
            aria-label="Close profile"
            onClick={() => show("")}
          >
            <X />
          </button>
          <div className="portrait">
            {name
              .trim()
              .split(/\s+/)
              .map((s) => s[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div className="accountName">
            <b>{name}</b>
            <button
              className="copyId"
              title="Copy workspace ID"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(uid);
                  C(true);
                  setTimeout(() => C(false), 1800);
                } catch {
                  window.prompt("Workspace ID", uid);
                }
              }}
            >
              {copied
                ? "ID copied"
                : (privateMode ? "User ID " : "Workspace ID ") + uid}
              <Copy size={15} />
            </button>
            <select
              aria-label="Workspace"
              value={privateMode ? "account" : "workspace"}
              onChange={(e) => {
                location.hash = e.target.value;
                location.reload();
              }}
            >
              <option value="workspace">Local workspace</option>
              <option value="account">Personal workspace</option>
            </select>
          </div>
        </div>
        <div className="accountContent">
          <section className="edition">
            <div>
              <Clock3 size={17} />
              Free plan · No expiry
            </div>
            <div>
              <Building2 />
              <strong>Local Edition</strong>
              <button
                className="secondary"
                aria-expanded={plans}
                onClick={() => P(!plans)}
              >
                Upgrade
              </button>
            </div>
            {plans && (
              <div className="inquiry">
                For hosted access or team requirements, contact SiliconValley
                Corporation.
                <a
                  className="link"
                  href={email + "SVC%20CRM%20upgrade%20enquiry"}
                >
                  Request upgrade details <ArrowRight />
                </a>
              </div>
            )}
          </section>
          {guide && (
            <section className="onboard">
              <button onClick={() => show("Quick guide")}>
                <Rocket />
                <span>
                  <b>Access your onboarding guide</b>
                  <small>Learn how to set up SVC CRM.</small>
                </span>
              </button>
              <button
                aria-label="Dismiss guide"
                onClick={() => {
                  localStorage[key] = "hidden";
                  G(false);
                }}
              >
                <X />
              </button>
            </section>
          )}
          <section className="appearance">
            <h3>Mode</h3>
            <div className="modes">
              {["Day", "Night", "Auto"].map((m, i) => {
                const Icon = [Sun, Moon, Monitor][i];
                return (
                  <button
                    key={m}
                    title={i === 2 ? "Follow system appearance" : m}
                    aria-pressed={mode === m}
                    onClick={() => {
                      update((localStorage.svcMode = m));
                      applyTheme();
                    }}
                  >
                    <Icon />
                    {m}
                  </button>
                );
              })}
            </div>
            <div className="tone">
              <h3>Themes</h3>
              {["Dark", "Lite"].map((t) => (
                <label key={t}>
                  <input
                    type="radio"
                    name="sidebar"
                    checked={tone === t}
                    onChange={() => {
                      tint((localStorage.svcTone = t));
                      applyTheme();
                    }}
                  />
                  {t}
                </label>
              ))}
            </div>
            <div className="swatches">
              {Object.entries(palette).map(([n, c]) => (
                <button
                  key={n}
                  aria-label={n}
                  title={n}
                  style={{ background: c }}
                  aria-pressed={c === color}
                  onClick={() => {
                    choose((localStorage.svcTheme = c));
                    applyTheme();
                  }}
                >
                  {color === c && <Check size={16} />}
                </button>
              ))}
            </div>
          </section>
          <h3>Need help?</h3>
          <div className="helpGrid">
            <a href={links.Instagram} target="_blank" rel="noreferrer">
              <MessageCircle />
              Instagram
            </a>
            <a
              href={
                email +
                "SVC%20CRM%20callback%20request&body=Please%20call%20me%20at%20"
              }
            >
              <Headphones />
              Request a call
            </a>
            <a href={"mailto:" + links.Email}>
              <Mail />
              Write to us
            </a>
            <a href={links.LinkedIn} target="_blank" rel="noreferrer">
              <Users />
              LinkedIn
            </a>
            <button onClick={() => show("Quick guide")}>
              <BookOpen />
              Quick guide
            </button>
            <a href="/?tour" target="_blank" rel="noreferrer">
              <PlayCircle />
              Take a tour
            </a>
          </div>
        </div>
      </div>
      <div className="accountFoot">
        <button onClick={() => show("Settings")}>
          <Settings />
          My account
        </button>
        <button onClick={signout}>
          <LogOut />
          {privateMode ? "Sign out" : "SVC home"}
        </button>
      </div>
    </>
  );
}
export function applyTheme() {
  const root = document.documentElement;
  const mode = localStorage.svcMode;
  root.classList.toggle(
    "night",
    mode === "Night" ||
      (mode === "Auto" && matchMedia("(prefers-color-scheme: dark)").matches),
  );
  root.classList.toggle("liteNav", localStorage.svcTone === "Lite");
  root.style.setProperty("--blue", localStorage.svcTheme || "#096fe9");
}
export function Tools({
  page,
  rows,
  open,
  money,
  privateMode,
}: {
  page: string;
  rows: Row[];
  open: (r: Row) => void;
  money: (n: number) => string;
  privateMode: boolean;
}) {
  const [month, M] = useState(day().slice(0, 7)),
    [pick, P] = useState(""),
    [message, T] = useState("");
  const deals = forecasts(rows).filter((r) => r.date.startsWith(month));
  const leads = rows.filter((r) => r.type === "Leads" && r.status === "New");
  const clients = rows.filter((r) => ["Leads", "Contacts"].includes(r.type));
  const client = clients.find((r) => r.id === pick);
  const overdue = rows.filter(
    (r) =>
      r.type === "Deals" && r.date < day() && !r.status.startsWith("Closed"),
  );
  if (page === "Forecasts")
    return (
      <article className="tool">
        <h2>
          Expected revenue{" "}
          <input
            aria-label="Forecast month"
            type="month"
            value={month}
            onChange={(e) => M(e.target.value)}
          />
        </h2>
        <strong>
          {money(Math.round(deals.reduce((a, r) => a + r.expected, 0)))}
        </strong>
        <p>
          Open deals weighted by stage. Qualification 20%, discovery 40%,
          proposal 60% and negotiation 80%.
        </p>
        {deals.map((r) => (
          <button
            key={r.id}
            onClick={() => open(rows.find((x) => x.id === r.id)!)}
          >
            {r.name} · {r.status}
            <b>{money(Math.round(r.expected))}</b>
          </button>
        ))}
        {!deals.length && <p>No open deals for this period.</p>}
      </article>
    );
  if (page === "Agents")
    return (
      <div className="panels">
        {[leads, overdue].map((list, i) => (
          <article key={i} className="tool">
            <h2>{i ? "Overdue deal review" : "New lead follow-up"}</h2>
            <p>
              Rule-based suggestions. Choose a record to draft a task for today.
            </p>
            {list.map((r) => (
              <button
                key={r.id}
                onClick={() =>
                  open({
                    ...blank("Tasks"),
                    company: r.company,
                    name: ("Follow up with " + r.name).slice(0, 300),
                  })
                }
              >
                {r.name}
                <Plus />
              </button>
            ))}
            {!list.length && <p>Nothing pending.</p>}
          </article>
        ))}
      </div>
    );
  if (page === "Vibe")
    return (
      <article className="tool">
        <h2>Follow-up writer</h2>
        <p>
          Personalise a template and review it before opening your email app.
        </p>
        <label>
          Lead or contact
          <select
            value={pick}
            onChange={(e) => {
              P(e.target.value);
              const r = clients.find((x) => x.id === e.target.value);
              T(
                r
                  ? "Hi " +
                      r.name.split(" ")[0] +
                      ",\n\nI wanted to follow up on our conversation" +
                      (r.company ? " about " + r.company : "") +
                      ". Would you have time this week to discuss next steps?"
                  : "",
              );
            }}
          >
            <option value="">Select a record</option>
            {clients.map((r) => (
              <option value={r.id} key={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </label>
        {client && (
          <>
            <textarea
              aria-label="Message"
              rows={7}
              value={message}
              onChange={(e) => T(e.target.value)}
            />
            <button
              onClick={() =>
                open({
                  ...blank("SalesInbox"),
                  name: "Following up",
                  company: client.company,
                  email: client.email,
                  notes: message,
                  source: client.name,
                })
              }
            >
              Review email draft <ArrowRight />
            </button>
          </>
        )}
      </article>
    );
  return (
    <article className="tool">
      <h2>SVC CRM · Model Context Protocol</h2>
      <p>
        Connect a trusted local MCP client to read module totals and weighted
        monthly forecasts. This connector only reads the original local
        workspace. It cannot modify records or access registered accounts.
      </p>
      {!privateMode && (
        <>
          <h2>Local stdio configuration</h2>
          <p>
            Replace the project path with the absolute path to your SVC CRM
            folder. MongoDB must be running.
          </p>
          <pre>
            {JSON.stringify(
              {
                mcpServers: {
                  "svc-crm": {
                    command: "node",
                    args: ["--import", "tsx", "backend/integrations/connector.ts"],
                    cwd: "YOUR_PROJECT_PATH",
                  },
                },
              },
              null,
              2,
            )}
          </pre>
        </>
      )}
    </article>
  );
}
