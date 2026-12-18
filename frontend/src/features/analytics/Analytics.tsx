import { useState, useEffect } from "react";
import {
  Star,
  RefreshCw,
  Plus,
  Ellipsis,
  Users,
  Building2,
  Handshake,
  Wallet,
  Settings2,
  ArrowLeft,
  ArrowRight,
  X,
  Inbox,
  Check,
} from "lucide-react";
import { day, type Row } from "../../../../shared/data";
import { scheduled } from "../../../../shared/modules";
import "../../styles/analytics.css";
const titles = [
  "Leads this month",
  "Revenue this month",
  "Deals in pipeline",
  "Accounts this month",
  "Lead generation target · This year",
  "Revenue target · This year",
  "Last 3 months performance",
  "Leads by source",
  "Top sales reps",
  "Leads by status",
  "Deals by status",
  "Invoices by status",
  "Cases by status",
];
const colors = [
  "#117be8",
  "#10a58b",
  "#8858de",
  "#ff912b",
  "#db508d",
  "#5984aa",
];
type Board = {
  name: string;
  items: number[];
  favorite: boolean;
  leads: number;
  revenue: number;
};
const initial: Board = {
  name: "Org Overview",
  items: titles.slice(0, 9).map((_, i) => i),
  favorite: false,
  leads: 1000,
  revenue: 1000000,
};
function totals(a: Row[]) {
  return a.reduce((v, r) => v + r.amount, 0);
}
function split(a: Row[], key: (r: Row) => string, revenue = false) {
  const counts = new Map<string, number>();
  for (const r of a) {
    const k = key(r) || "Unassigned";
    counts.set(k, (counts.get(k) || 0) + (revenue ? r.amount : 1));
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}
export function Analytics({
  rows,
  money,
  workspace,
  refresh,
}: {
  rows: Row[];
  money: (v: number) => string;
  workspace: string;
  refresh: () => Promise<void>;
}) {
  const key = "svcDashboards:" + workspace;
  const [state, set] = useState<{ boards: Board[]; index: number }>(
    () =>
      JSON.parse(localStorage.getItem(key) || "null") || {
        boards: [initial],
        index: 0,
      },
  );
  const { boards, index } = state,
    b = boards[index];
  const [dialog, D] = useState(""),
    [filter, F] = useState("All"),
    [widget, W] = useState(0),
    [msg, M] = useState(""),
    [busy, U] = useState(false);
  function save(boards: Board[], index: number) {
    const next = { boards, index };
    localStorage.setItem(key, JSON.stringify(next));
    set(next);
    D("");
    M("");
  }
  function update(changes: Partial<Board>) {
    save(
      boards.map((x, i) => (i === index ? { ...x, ...changes } : x)),
      index,
    );
  }
  function move(n: number) {
    const items = [...b.items],
      i = items.indexOf(widget);
    [items[i], items[i + n]] = [items[i + n], items[i]];
    update({ items });
  }
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") D("");
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  const today = day(),
    year = today.slice(0, 4),
    month = today.slice(0, 7);
  const group = (type: string) => rows.filter((r) => r.type === type);
  const leads = group("Leads"),
    deals = group("Deals"),
    won = deals.filter((r) => r.status === "Closed Won" && r.date <= today);
  const range = (a: Row[], prefix = month) =>
    a.filter((r) => r.date.startsWith(prefix) && r.date <= today);
  const sales = split(won, (r) => r.details?.owner || "Unassigned", true);
  const sources = split(leads, (r) => r.source);
  const metrics = [
    range(leads).length,
    money(totals(range(won))),
    deals.filter((r) => !r.status.startsWith("Closed")).length,
    range(group("Accounts")).length,
  ];
  const empty = (
    <div className="noChart">
      <Inbox />
      No data available
    </div>
  );
  function chart(i: number) {
    if (i < 4) {
      const Icon = [Users, Wallet, Handshake, Building2][i];
      return (
        <div className="metricValue">
          <span style={{ background: colors[i] + "1a", color: colors[i] }}>
            <Icon />
          </span>
          <strong>{metrics[i]}</strong>
        </div>
      );
    }
    if (i === 4 || i === 5) {
      const v = i === 4 ? range(leads, year).length : totals(range(won, year)),
        target = i === 4 ? b.leads : b.revenue,
        portion = Math.min(1, v / target),
        format = i === 4 ? String : money;
      return (
        <div className="goalChart">
          {i === 4 ? (
            <svg
              viewBox="0 0 240 130"
              role="img"
              aria-label={v + " of " + target + " leads"}
            >
              <path
                d="M18 118A102 102 0 0 1 222 118"
                stroke="var(--line)"
                strokeWidth="26"
                fill="none"
              />
              <path
                d="M18 118A102 102 0 0 1 222 118"
                pathLength="100"
                stroke="var(--blue)"
                strokeDasharray={portion * 100 + " 100"}
                strokeWidth="26"
                fill="none"
              />
              <path
                d="M120 113L31 118L120 123Z"
                fill="currentColor"
                transform={"rotate(" + 180 * portion + " 120 118)"}
              />
              <circle cx="120" cy="118" r="7" fill="currentColor" />
            </svg>
          ) : (
            <>
              <strong>{money(v)}</strong>
              <div className="targetBar">
                <div style={{ width: portion * 80 + "%" }} />
              </div>
            </>
          )}
          <div>
            <b>{format(v)} achieved</b>
            <span>Target {format(target)}</span>
          </div>
          <small>
            {v >= target
              ? "Target reached"
              : format(Math.max(0, target - v)) + " remaining"}{" "}
            · {Math.round((v / target) * 100)}%
          </small>
        </div>
      );
    }
    if (i === 6)
      return (
        <div className="performance">
          <div>
            <b>Month</b>
            <b>Leads</b>
            <b>Revenue</b>
          </div>
          {[2, 1, 0].map((n) => {
            const d = new Date();
            d.setDate(1);
            d.setMonth(d.getMonth() - n);
            const m = day(0, d).slice(0, 7);
            return (
              <div key={n}>
                <span>
                  {d.toLocaleDateString("en-GB", {
                    month: "short",
                    year: "2-digit",
                  })}
                </span>
                <span>{range(leads, m).length}</span>
                <b>{money(totals(range(won, m)))}</b>
              </div>
            );
          })}
        </div>
      );
    if (i === 7) {
      let start = 0;
      const gradient = sources
        .map(([, n], j) => {
          const prev = start;
          start += (n * 100) / leads.length;
          return colors[j % 6] + " " + prev + "% " + start + "%";
        })
        .join(",");
      return !sources.length ? (
        empty
      ) : (
        <div className="sources">
          <div
            className="ring"
            style={{ background: "conic-gradient(" + gradient + ")" }}
          >
            <b>{leads.length}</b>
          </div>
          <div>
            {sources.map(([label, v], j) => (
              <div key={label}>
                <i style={{ background: colors[j % 6] }} />
                {label}
                <b>{v}</b>
              </div>
            ))}
          </div>
        </div>
      );
    }
    const entries =
      i === 8 ? sales : split(group(titles[i].split(" ")[0]), (r) => r.status);
    return !entries.length ? (
      empty
    ) : (
      <div className="ranking">
        {entries.map(([label, v], j) => (
          <div key={label}>
            <span>{label}</span>
            <b>{i === 8 ? money(v) : v}</b>
            <div>
              <div
                style={{
                  background: colors[j % 6],
                  width: (100 * v) / Math.max(1, entries[0][1]) + "%",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  }
  const shown = boards
    .map((x, i) => ({ x, i }))
    .filter(({ x }) => filter === "All" || x.favorite);
  return (
    <div className="analytics">
      <div className="dashActions">
        <select
          aria-label="Dashboard filter"
          value={filter}
          onChange={(e) => {
            F(e.target.value);
            if (e.target.value !== "All" && !b.favorite)
              save(
                boards,
                boards.findIndex((x) => x.favorite),
              );
          }}
        >
          <option>All</option>
          <option disabled={!boards.some((x) => x.favorite)}>Favorites</option>
        </select>
        <button
          className="secondary"
          aria-label="Favorite dashboard"
          aria-pressed={b.favorite}
          onClick={() => {
            F("All");
            update({ favorite: !b.favorite });
          }}
        >
          <Star fill={b.favorite ? "#ffad32" : "none"} />
        </button>
        <select
          aria-label="Dashboard"
          value={index}
          onChange={(e) => save(boards, +e.target.value)}
        >
          {shown.map(({ x, i }) => (
            <option key={i} value={i}>
              {x.name}
            </option>
          ))}
        </select>
        <button
          className="ml-auto"
          disabled={busy}
          title="Refresh analytics"
          onClick={async () => {
            U(true);
            try {
              await refresh();
              M("Updated " + new Date().toLocaleTimeString());
            } catch {
              M("Refresh failed. Check your connection.");
            } finally {
              U(false);
            }
          }}
        >
          <RefreshCw className={busy ? "animate-spin" : ""} />
        </button>
        <button className="secondary" onClick={() => D("Add Component")}>
          Add Component
        </button>
        <button className="primary" onClick={() => D("Create Dashboard")}>
          <Plus />
          Create Dashboard
        </button>
        <button
          title="Dashboard options"
          onClick={() => D("Dashboard options")}
        >
          <Ellipsis />
        </button>
      </div>
      {msg && <small role="status">{msg}</small>}
      <div className="dashGrid">
        {b.items.map((i) => (
          <article key={i} className={"widget widget" + i}>
            <h2>
              {titles[i]}
              <button
                title={"Configure " + titles[i]}
                onClick={() => {
                  W(i);
                  D("Component settings");
                }}
              >
                <Settings2 />
              </button>
            </h2>
            {chart(i)}
          </article>
        ))}
      </div>
      {!b.items.length && (
        <article className="emptyModule">
          <button className="primary" onClick={() => D("Add Component")}>
            Add your first component
          </button>
        </article>
      )}

      {dialog && (
        <div className="shade">
          <article className="dialog" role="dialog">
            <h2>
              {dialog}
              <button aria-label="Close" onClick={() => D("")}>
                <X />
              </button>
            </h2>
            {dialog === "Add Component" ? (
              <div className="pickChart">
                {titles.map((title, i) => (
                  <button
                    key={title}
                    disabled={b.items.includes(i)}
                    onClick={() => update({ items: [...b.items, i] })}
                  >
                    {title}
                    {b.items.includes(i) ? <Check /> : <Plus />}
                  </button>
                ))}
                {b.items.length === titles.length && (
                  <p>
                    All components are displayed. Remove one in its settings or
                    create another dashboard.
                  </p>
                )}
              </div>
            ) : dialog === "Component settings" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const value = Number(
                    new FormData(e.currentTarget).get("target"),
                  );
                  if (widget === 4) update({ leads: value });
                  else update({ revenue: value });
                }}
              >
                <b className="col-span-full">{titles[widget]}</b>
                <button
                  type="button"
                  className="secondary"
                  disabled={b.items[0] === widget}
                  onClick={() => move(-1)}
                >
                  <ArrowLeft />
                  Move earlier
                </button>
                <button
                  type="button"
                  className="secondary"
                  disabled={b.items.at(-1) === widget}
                  onClick={() => move(1)}
                >
                  Move later
                  <ArrowRight />
                </button>
                {[4, 5].includes(widget) && (
                  <label className="col-span-full">
                    Annual target
                    <input
                      name="target"
                      type="number"
                      min={1}
                      required
                      defaultValue={widget === 4 ? b.leads : b.revenue}
                    />
                  </label>
                )}
                <footer>
                  <button
                    className="mr-auto text-red-600"
                    type="button"
                    onClick={() =>
                      update({ items: b.items.filter((x) => x !== widget) })
                    }
                  >
                    Remove component
                  </button>
                  {[4, 5].includes(widget) && (
                    <button className="primary">Save target</button>
                  )}
                </footer>
              </form>
            ) : dialog === "Delete dashboard" ? (
              <div className="p-6">
                Delete {b.name}? Your CRM records will be kept.
                <footer>
                  <button onClick={() => D("")}>Cancel</button>
                  <button
                    className="primary"
                    onClick={() => {
                      F("All");
                      save(
                        boards.filter((_, i) => i !== index),
                        0,
                      );
                    }}
                  >
                    Delete
                  </button>
                </footer>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = new FormData(e.currentTarget),
                    name = String(form.get("name")).trim(),
                    create = dialog === "Create Dashboard";
                  if (
                    !name ||
                    boards.some(
                      (x, i) =>
                        (create || i !== index) &&
                        x.name.toLowerCase() === name.toLowerCase(),
                    )
                  ) {
                    const input = e.currentTarget.querySelector("input")!;
                    input.setCustomValidity("Enter a unique dashboard name");
                    input.reportValidity();
                    return;
                  }
                  const values = {
                    name,
                    leads: Number(form.get("leads")),
                    revenue: Number(form.get("revenue")),
                  };
                  if (create) {
                    F("All");
                    save(
                      [
                        ...boards,
                        {
                          ...initial,
                          ...values,
                          items: form.get("copy") ? b.items : [],
                        },
                      ],
                      boards.length,
                    );
                  } else update(values);
                }}
              >
                <label className="col-span-full">
                  Dashboard name
                  <input
                    required
                    name="name"
                    maxLength={48}
                    onInput={(e) => e.currentTarget.setCustomValidity("")}
                    defaultValue={dialog === "Create Dashboard" ? "" : b.name}
                  />
                </label>
                <label>
                  Annual lead target
                  <input
                    type="number"
                    name="leads"
                    required
                    min="1"
                    defaultValue={b.leads}
                  />
                </label>
                <label>
                  Annual revenue target
                  <input
                    type="number"
                    name="revenue"
                    required
                    min="1"
                    defaultValue={b.revenue}
                  />
                </label>
                {dialog === "Create Dashboard" && (
                  <label className="col-span-full flex gap-3">
                    <input
                      type="checkbox"
                      name="copy"
                      style={{ width: 16, margin: 0 }}
                    />
                    Copy current components
                  </label>
                )}
                <footer>
                  {dialog !== "Create Dashboard" && boards.length > 1 && (
                    <button
                      type="button"
                      className="mr-auto text-red-600"
                      onClick={() => D("Delete dashboard")}
                    >
                      Delete dashboard
                    </button>
                  )}
                  <button className="primary">
                    {dialog === "Create Dashboard" ? "Create" : "Save"}
                  </button>
                </footer>
              </form>
            )}
          </article>
        </div>
      )}
    </div>
  );
}
export function Queue({
  rows,
  open,
  complete,
}: {
  rows: Row[];
  open: (r: Row) => void;
  complete: (r: Row) => void;
}) {
  const [filter, F] = useState("All");
  const data = rows
    .filter(
      (r) =>
        scheduled(r.type) &&
        r.status === "Open" &&
        (filter === "All" || filter === r.type),
    )
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  return (
    <article className="tool">
      <h2>
        Open activities
        <select
          aria-label="Activity type"
          value={filter}
          onChange={(e) => F(e.target.value)}
        >
          {["All", "Tasks", "Calls", "Meetings", "Visits"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </h2>
      {["Overdue", "Today", "Upcoming"].map((title, i) => {
        const list = data.filter(
          (r) => (r.date < day() ? 0 : r.date === day() ? 1 : 2) === i,
        );
        return (
          <section key={title}>
            <h3>
              {title} · {list.length}
            </h3>
            {list.map((r) => (
              <div className="task" key={r.id}>
                <input
                  type="checkbox"
                  aria-label={"Complete " + r.name}
                  onChange={() => complete(r)}
                  checked={false}
                />
                <button onClick={() => open(r)}>{r.name}</button>
                <small>
                  {r.type} · {r.date} {r.time}
                </small>
              </div>
            ))}
          </section>
        );
      })}
    </article>
  );
}
