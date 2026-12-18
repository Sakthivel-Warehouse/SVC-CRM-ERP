import { useState } from "react";
import {
  Filter,
  Columns3,
  List,
  Settings,
  Download,
  Folder,
} from "lucide-react";
import { stages, day, type Row } from "../../../../shared/data";
import { getValue, sections } from "../../../../shared/fields";
import { download } from "./Import";
const columns: Record<string, string> = {
  Leads: "name company email phone status",
  Contacts: "name company email phone",
  Accounts: "name phone website owner",
  Deals: "name company amount status date",
  Tasks: "name date status priority company",
  Meetings: "name date end company contact",
  Calls: "name direction date duration company",
  Documents: "name folder source status owner",
  Campaigns: "name source status date end amount",
  Projects: "name deal milestone status date",
};
export function Records({
  page,
  rows,
  open,
  move,
  money,
  workspace,
  filter,
  clear,
  folder,
  setFolder,
}: {
  page: string;
  rows: Row[];
  open: (r: Row) => void;
  move: (id: string, s: string) => void;
  money: (n: number) => string;
  workspace: string;
  filter: string;
  clear: () => void;
  folder: string;
  setFolder: (s: string) => void;
}) {
  const fields = Object.values(sections(page)).flat(),
    keys = (columns[page] || "name company reference status date").split(" ");
  const key = workspace + "-view-" + page;
  const [query, Q] = useState(""),
    [field, F] = useState(""),
    [system, Y] = useState(""),
    [sort, S] = useState(""),
    [panel, P] = useState(innerWidth > 850),
    [selected, T] = useState<string[]>([]),
    [offset, O] = useState(0),
    [board, B] = useState(false),
    [settings, H] = useState(false),
    [search, R] = useState("");
  const [config, C] = useState<{
    name: string;
    by: string;
    color: string;
    fields: string[];
  }>(
    () =>
      JSON.parse(localStorage[key] || "null") || {
        name: "Task board",
        by: "status",
        color: "Mono color",
        fields: ["date", "company"],
      },
  );
  const [draft, D] = useState(config);
  const docs = page === "Documents",
    deals = page === "Deals",
    tasks = page === "Tasks";
  const [folders, G] = useState<string[]>(() =>
    JSON.parse(localStorage[key + "folders"] || "[]"),
  );
  const label = (k: string) =>
    k === "name" && page === "Meetings"
      ? "Title"
      : k === "date" && page === "Meetings"
        ? "From"
        : k === "end" && page === "Meetings"
          ? "To"
          : k === "date" && page === "Calls"
            ? "Call Start Time"
            : fields.find((f) => f.key === k)?.label || k;
  function value(r: Row, k: string) {
    const v = getValue(r, k);
    if (k === "folder") return v || "SVC CRM";
    if (k === "date" && ["Calls", "Meetings"].includes(page))
      return v + " " + r.time;
    if (k === "end" && page === "Meetings")
      return [v, r.details?.until].filter(Boolean).join(" ");
    return v;
  }
  const list = rows
    .filter(
      (r) =>
        (!folder || folder === value(r, "folder")) &&
        (!system ||
          (system === "Today"
            ? r.date === day()
            : system === "Sample records"
              ? r.sample
              : system === "Non-sample records"
                ? !r.sample
                : r.status === system)) &&
        (field ? [value(r, field)] : fields.map((f) => value(r, f.key))).some(
          (v) => v.toLowerCase().includes(query.toLowerCase()) && (!field || v),
        ),
    )
    .sort((a, b) =>
      sort
        ? value(a, sort).localeCompare(value(b, sort), undefined, {
            numeric: true,
          })
        : 0,
    );
  const start = offset >= list.length ? 0 : offset,
    visible = list.slice(start, start + 20),
    marked = list.filter((r) => selected.includes(r.id));
  const by = deals ? "status" : config.by;
  const lanes = deals
    ? stages
    : Array.from(
        new Set([
          ...(fields.find((f) => f.key === by)?.choices || []),
          ...list.map((r) => value(r, by)),
        ]),
      );
  function configure() {
    D(config);
    R("");
    H(true);
  }
  return (
    <article className="recordList">
      <div className="toolbar">
        <strong>{folder || "All " + page}</strong>
        <button onClick={() => P(!panel)} aria-pressed={panel}>
          {docs ? <Folder /> : <Filter />}
          {docs ? "Folders" : "Filter"}
        </button>
        <select
          aria-label="Sort by"
          value={sort}
          onChange={(e) => S(e.target.value)}
        >
          <option value="">Newest first</option>
          {keys.map((k) => (
            <option key={k} value={k}>
              Sort by {label(k)}
            </option>
          ))}
        </select>
        {(tasks || deals) && (
          <button
            onClick={() =>
              tasks && !board && !localStorage[key] ? configure() : B(!board)
            }
          >
            {board ? <List /> : <Columns3 />}
            {board ? "List" : "Board"}
          </button>
        )}
        {tasks && board && (
          <button onClick={configure}>
            <Settings />
            {config.name}
          </button>
        )}
        {filter && <button onClick={clear}>{filter} ×</button>}
        <button
          className="ml-auto"
          onClick={() => download(page, marked.length ? marked : list)}
        >
          <Download />
          Export {marked.length || ""}
        </button>
      </div>
      <div className="recordSplit">
        {panel && (
          <div className="criteria">
            {docs && (
              <>
                <b>My Folders</b>
                {[
                  "",
                  ...new Set([
                    "SVC CRM",
                    ...folders,
                    ...rows.map((r) => value(r, "folder")),
                  ]),
                ].map((t) => (
                  <button key={t} onClick={() => setFolder(t)}>
                    <Folder size={16} />
                    {t || "All documents"}
                  </button>
                ))}
                <button
                  onClick={() => {
                    const t = prompt("Team folder name")?.trim();
                    if (t && t.length <= 100) {
                      const a = [...folders, t];
                      G(a);
                      localStorage[key + "folders"] = JSON.stringify(a);
                      setFolder(t);
                    }
                  }}
                >
                  + New team folder
                </button>
              </>
            )}
            <b>Filter {page} by</b>
            <input
              type="search"
              placeholder="Search records"
              aria-label="Filter records"
              value={query}
              onChange={(e) => {
                Q(e.target.value);
                O(0);
              }}
            />
            <details open>
              <summary>System filters</summary>
              {[
                "Today",
                "Sample records",
                "Non-sample records",
                ...new Set(rows.map((r) => r.status).filter(Boolean)),
              ].map((t) => (
                <label key={t}>
                  <input
                    type="checkbox"
                    checked={system === t}
                    onChange={() => Y(system === t ? "" : t)}
                  />
                  {t}
                </label>
              ))}
            </details>
            <details open>
              <summary>Filter by field</summary>
              {fields.map((f) => (
                <label key={f.key}>
                  <input
                    type="checkbox"
                    checked={field === f.key}
                    onChange={() => F(field === f.key ? "" : f.key)}
                  />
                  {label(f.key)}
                </label>
              ))}
            </details>
          </div>
        )}
        <div className="min-w-0 flex-1 overflow-auto">
          {board ? (
            <div className="flex gap-3 p-4">
              {lanes.map((s, i) => {
                const cards = list.filter((r) => value(r, by) === s);
                return (
                  <div
                    className="lane"
                    key={s}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      const id = e.dataTransfer.getData("text");
                      if (
                        cards.every((r) => r.id !== id) &&
                        list.some((r) => r.id === id)
                      )
                        move(id, s);
                    }}
                  >
                    <div
                      style={{
                        borderColor:
                          config.color === "Multi color"
                            ? "hsl(" + i * 79 + " 65% 50%)"
                            : undefined,
                      }}
                    >
                      <b>
                        {s || "Unassigned"} · {cards.length}
                      </b>
                      {deals && (
                        <p>
                          {[20, 40, 60, 80, 100, 0][i]}% ·{" "}
                          {money(cards.reduce((a, r) => a + r.amount, 0))}
                        </p>
                      )}
                    </div>
                    {cards.map((r) => (
                      <button
                        key={r.id}
                        draggable={by === "status"}
                        onDragStart={(e) =>
                          e.dataTransfer.setData("text", r.id)
                        }
                        onClick={() => open(r)}
                      >
                        <b>{r.name}</b>
                        {(deals
                          ? ["company", "contact", "owner", "amount", "date"]
                          : config.fields
                        ).map((k) => (
                          <p key={k}>
                            {k === "amount" ? money(r.amount) : value(r, k)}
                          </p>
                        ))}
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          ) : (
            <>
              {!list.length && (
                <div className="p-6 text-center">
                  {docs && !rows.length
                    ? "No documents yet. Create a document link or import a CSV."
                    : "No matching records"}
                </div>
              )}
              <table>
                <thead>
                  <tr>
                    <th>
                      <input
                        type="checkbox"
                        aria-label="Select page"
                        checked={
                          !!visible.length &&
                          visible.every((r) => selected.includes(r.id))
                        }
                        onChange={(e) =>
                          T(
                            e.target.checked
                              ? [
                                  ...new Set([
                                    ...selected,
                                    ...visible.map((r) => r.id),
                                  ]),
                                ]
                              : selected.filter(
                                  (id) => !visible.some((r) => r.id === id),
                                ),
                          )
                        }
                      />
                    </th>
                    {keys.map((k) => (
                      <th key={k}>{label(k)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visible.map((r) => (
                    <tr key={r.id} onClick={() => open(r)}>
                      <td>
                        <input
                          aria-label={"Select " + r.name}
                          type="checkbox"
                          checked={selected.includes(r.id)}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) =>
                            T(
                              e.target.checked
                                ? [...selected, r.id]
                                : selected.filter((id) => id !== r.id),
                            )
                          }
                        />
                      </td>
                      {keys.map((k) => (
                        <td key={k}>
                          {k === "amount" ? (
                            money(r.amount)
                          ) : k === "name" ? (
                            <button>{r.name}</button>
                          ) : k === "source" &&
                            docs &&
                            /^https?:\/\//i.test(r.source) ? (
                            <a
                              href={r.source}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                            >
                              Open document ↗
                            </a>
                          ) : (
                            value(r, k) || "—"
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex gap-4 p-4">
                <span className="mr-auto">Total records · {list.length}</span>
                <button disabled={!start} onClick={() => O(start - 20)}>
                  Previous
                </button>
                {list.length ? start + 1 : 0}–{start + visible.length}
                <button
                  disabled={start + 20 >= list.length}
                  onClick={() => O(start + 20)}
                >
                  Next
                </button>
              </div>
            </>
          )}
        </div>
      </div>
      {settings && (
        <div className="shade">
          <article role="dialog" className="dialog">
            <h2>Kanban view settings</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                localStorage[key] = JSON.stringify(draft);
                C(draft);
                H(false);
                B(true);
              }}
            >
              <label>
                Kanban view name
                <input
                  required
                  value={draft.name}
                  onChange={(e) => D({ ...draft, name: e.target.value })}
                />
              </label>
              <label>
                Categorize by
                <select
                  value={draft.by}
                  onChange={(e) => D({ ...draft, by: e.target.value })}
                >
                  {["status", "priority", "owner", "company"].map((k) => (
                    <option key={k} value={k}>
                      {label(k)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Header style
                <select
                  value={draft.color}
                  onChange={(e) => D({ ...draft, color: e.target.value })}
                >
                  <option>Mono color</option>
                  <option>Multi color</option>
                </select>
              </label>
              <input
                placeholder="Find a field"
                value={search}
                onChange={(e) => R(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-4">
                {[false, true].map((on) => (
                  <div key={String(on)}>
                    <b>{on ? "Selected" : "Available"}</b>
                    {on && <p>Subject *</p>}
                    {fields
                      .filter(
                        (f) =>
                          f.key !== "name" &&
                          draft.fields.includes(f.key) === on &&
                          (on ||
                            f.label
                              .toLowerCase()
                              .includes(search.toLowerCase())),
                      )
                      .map((f) => (
                        <button
                          type="button"
                          className="block p-1"
                          key={f.key}
                          onClick={() =>
                            D({
                              ...draft,
                              fields: on
                                ? draft.fields.filter((k) => k !== f.key)
                                : [...draft.fields, f.key],
                            })
                          }
                        >
                          {on ? "− " : "+ "}
                          {f.label}
                        </button>
                      ))}
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => H(false)}>
                Cancel
              </button>
              <button className="primary">Save</button>
            </form>
          </article>
        </div>
      )}
    </article>
  );
}
