import { useEffect, useState, type FormEvent } from "react";
import { GraduationCap, RefreshCw } from "lucide-react";
import "../../styles/education.css";
const api = "/api/private/education";
const years = ["First year", "Second year", "Third year", "Final year"];
const tabs = [
  "Department",
  "Marks",
  "Rank holders",
  "Assessments",
  "Fees pending",
  "Announcements",
  "Study material",
];
const fees = ["tuition", "transport", "hostel", "other", "paid"],
  marks = ["internal", "external", "cycle"];
const labels: Record<string, string> = {
  tuition: "Tuition",
  transport: "Transport",
  hostel: "Hostel",
  other: "Other fees",
  paid: "Paid",
  internal: "Internal",
  external: "External",
  cycle: "Cycle test",
};
type Item = {
  _id: string;
  kind: string;
  roll: string;
  dept: string;
  year: string;
  section: string;
  name: string;
  subject: string;
  score: number;
  title: string;
  text: string;
  created: string;
  category: string;
  verified: boolean;
  file?: { type: string };
} & Record<string, any>;
type State = { role: string; dept?: string; items: Item[]; ranks: Item[] };
const money = (v: number) =>
  v.toLocaleString("en-IN", { style: "currency", currency: "INR" });
export function Education({
  exit,
  signout,
}: {
  exit?: () => void;
  signout: () => void;
}) {
  const [data, set] = useState<State>(),
    [tab, T] = useState(0),
    [dept, D] = useState("CSE"),
    [section, S] = useState(""),
    [year, Y] = useState(""),
    [query, Q] = useState(""),
    [edit, E] = useState<Item>(),
    [role, R] = useState("student"),
    [error, err] = useState(""),
    [busy, B] = useState(false),
    [all, A] = useState(false);
  async function load() {
    try {
      const r = await fetch(api);
      if (!r.ok) throw Error("Sign in to access Education.");
      const x: State = await r.json();
      set(x);
      if (x.dept) D(x.dept);
      err("");
    } catch (e) {
      err(String(e));
    }
  }
  useEffect(() => {
    load();
  }, []);
  if (!data)
    return (
      <div className="p-8">
        {error || "Loading Education…"}{" "}
        {error && <a href="/?signin">Sign in</a>}
      </div>
    );
  const admin = data.role === "admin",
    student = data.role === "student";
  const items = data.items.filter((r) => r.dept === dept);
  const departments = Array.from(
    new Set([
      "CSE",
      "ECE",
      "EEE",
      "IT",
      ...data.items.map((r) => r.dept),
      dept,
    ]),
  );
  const matches = (r: Item) =>
    (!section || r.section === section) && (!year || r.year === year);
  const people = items
    .filter(
      (r) =>
        r.kind === "student" &&
        matches(r) &&
        (r.name + " " + r.roll).toLowerCase().includes(query.toLowerCase()),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  const ranks = data.ranks
    .filter((r) => r.dept === dept && matches(r))
    .sort((a, b) => b.score - a.score);
  const posts = items.filter(
    (r) => r.kind === (tab === 5 ? "announcement" : "material"),
  );
  const kind = [
    role,
    "marks",
    "",
    "assessment",
    "fees",
    "announcement",
    "material",
  ][tab];
  const keys = tab === 1 ? marks : fees;
  async function send(payload: object) {
    B(true);
    try {
      const r = await fetch(api, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!r.ok) throw Error(await r.text());
      E(undefined);
      await load();
    } catch (e) {
      err(String(e));
    } finally {
      B(false);
    }
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const payload: Record<string, unknown> = {
      kind,
      dept,
      ...Object.fromEntries(f),
    };
    if (tab === 1 || tab === 4)
      keys.forEach((k) => (payload[k] = Number(f.get(k))));
    const file = f.get("file");
    delete payload.file;
    if (file instanceof File && file.size) {
      if (file.size > 3145728) return err("Choose a file under 3 MB.");
      const reader = new FileReader();
      B(true);
      reader.onerror = () => {
        B(false);
        err("Cannot read file");
      };
      reader.onload = () => {
        payload.file = {
          type: file.type,
          data: String(reader.result).split(",")[1],
        };
        send(payload);
      };
      reader.readAsDataURL(file);
      return;
    }
    await send(payload);
  }
  function reset() {
    E(undefined);
    err("");
  }
  const person = (s: Item) => (
    <>
      <td>
        <b>{s.name}</b>
        <br />
        {s.roll}
      </td>
      <td>
        {s.year} · {s.section}
      </td>
    </>
  );
  const head = (
    <>
      <th>Student / Roll no.</th>
      <th>Year · Section</th>
    </>
  );
  return (
    <div className="edu">
      <div className="eduTop">
        <GraduationCap />
        <strong>SVC CRM / Education</strong>
        <span>{data.role}</span>
        <button aria-label="Refresh Education" onClick={load}>
          <RefreshCw />
        </button>
        {exit && <button onClick={exit}>Back to CRM</button>}
        <button onClick={signout}>Sign out</button>
      </div>
      <div className="eduBody">
        <div className="eduTabs">
          {tabs.map((t, i) => (
            <button
              key={t}
              aria-pressed={tab === i}
              onClick={() => {
                reset();
                T(i);
                Q("");
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="eduTools">
          <h1>{tabs[tab]}</h1>
          {admin ? (
            <select
              aria-label="Department"
              value={dept}
              onChange={(e) => {
                reset();
                D(e.target.value);
                S("");
                Y("");
                Q("");
              }}
            >
              {departments.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          ) : (
            <b>{dept}</b>
          )}
          {tab < 5 && !student && (
            <>
              <select
                aria-label="Filter year"
                value={year}
                onChange={(e) => Y(e.target.value)}
              >
                <option value="">All years</option>
                {years.map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
              <select
                aria-label="Filter section"
                value={section}
                onChange={(e) => S(e.target.value)}
              >
                <option value="">All sections</option>
                {Array.from(
                  new Set([
                    "A",
                    "B",
                    "C",
                    ...items
                      .filter((i) => i.kind === "student")
                      .map((i) => i.section),
                  ]),
                )
                  .sort()
                  .map((s) => (
                    <option key={s}>{s}</option>
                  ))}
              </select>
              {tab !== 2 && (
                <input
                  placeholder="Name or roll number"
                  value={query}
                  onChange={(e) => Q(e.target.value)}
                />
              )}
            </>
          )}
          {admin && tab === 0 && (
            <button
              onClick={() => {
                const d = prompt("Department code")?.trim().toUpperCase();
                if (d && d.length <= 100) {
                  reset();
                  D(d);
                  S("");
                  Y("");
                }
              }}
            >
              + Department
            </button>
          )}
          {((admin && [0, 1, 3, 4, 5, 6].includes(tab)) ||
            (tab === 3 && student) ||
            (tab === 5 && data.role === "staff")) && (
            <button className="primary" onClick={() => E({} as Item)}>
              {
                [
                  "+ Link account",
                  "+ Enter marks",
                  "",
                  "Upload assessment",
                  "Set fees",
                  "Post announcement",
                  "Add material",
                ][tab]
              }
            </button>
          )}
        </div>
        {error && <p role="alert">{error}</p>}
        {edit && (
          <form key={tab + ":" + edit._id} onSubmit={submit}>
            {tab === 0 && (
              <>
                <label>
                  Account type
                  <select value={role} onChange={(e) => R(e.target.value)}>
                    <option value="student">Student</option>
                    <option value="staff">Staff</option>
                  </select>
                </label>
                <label>
                  Full name
                  <input required name="name" />
                </label>
                <label>
                  Registered SVC email
                  <input required type="email" name="email" />
                </label>
                {role === "student" && (
                  <>
                    <label>
                      Roll number
                      <input required name="roll" />
                    </label>
                    <label>
                      Section
                      <input
                        required
                        name="section"
                        defaultValue={section || "A"}
                      />
                    </label>
                    <label>
                      Year
                      <select name="year" defaultValue={year || years[0]}>
                        {years.map((y) => (
                          <option key={y}>{y}</option>
                        ))}
                      </select>
                    </label>
                  </>
                )}
              </>
            )}
            {[1, 3, 4].includes(tab) && (
              <label>
                Student
                <select required name="roll" defaultValue={edit.roll || ""}>
                  {!student && <option value="">Select student</option>}
                  {people.map((s) => (
                    <option key={s.roll} value={s.roll}>
                      {s.roll} · {s.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {tab === 1 && (
              <label>
                Subject / Exam
                <input name="subject" required defaultValue={edit.subject} />
              </label>
            )}
            {[1, 4].includes(tab) &&
              keys.map((k) => (
                <label key={k}>
                  {labels[k]}
                  {tab === 1 ? " / 100" : " (₹)"}
                  <input
                    name={k}
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    max={tab === 1 ? 100 : 100000000}
                    defaultValue={edit[k]}
                  />
                </label>
              ))}
            {tab === 6 && (
              <label>
                Category
                <select name="category">
                  <option>Question papers</option>
                  <option>Important questions</option>
                </select>
              </label>
            )}
            {[3, 5, 6].includes(tab) && (
              <label>
                Title
                <input required name="title" />
              </label>
            )}
            {tab >= 5 && (
              <label>
                Content
                <textarea name="text" required={tab === 5} maxLength={8000} />
              </label>
            )}
            {[3, 6].includes(tab) && (
              <label>
                Photo or PDF · 3 MB maximum
                <input
                  type="file"
                  accept="image/jpeg,image/png,application/pdf"
                  required={tab === 3}
                  name="file"
                />
              </label>
            )}
            <div>
              <button className="primary" disabled={busy}>
                Save
              </button>{" "}
              <button type="button" onClick={reset}>
                Cancel
              </button>
            </div>
          </form>
        )}
        {tab === 0 && admin && (
          <p>
            Link an existing SVC account to {dept}. Staff can review assessments
            and post announcements. Students can view their records and submit
            work.
          </p>
        )}
        {tab === 4 && (
          <label>
            <input type="checkbox" checked={all} onChange={() => A(!all)} />{" "}
            Show all students, including paid and unassigned fees
          </label>
        )}
        {tab === 2 && (
          <p>
            Ranked by combined internal, external and cycle test marks across
            recorded subjects. Select a year and section to narrow the list.
          </p>
        )}
        {tab < 5 ? (
          <article className="overflow-auto">
            <table>
              <thead>
                <tr>
                  {tab === 2 && <th>Rank</th>}
                  {head}
                  {tab === 1 && <th>Subject / Exam</th>}
                  {[1, 4].includes(tab) &&
                    keys.map((k) => <th key={k}>{labels[k]}</th>)}
                  {tab === 4 && (
                    <>
                      <th>Total fees</th>
                      <th>Pending</th>
                    </>
                  )}
                  {tab === 2 && <th>Total marks</th>}
                  {tab === 3 && (
                    <>
                      <th>Assessment</th>
                      <th>Review</th>
                    </>
                  )}
                  <th />
                </tr>
              </thead>
              <tbody>
                {tab === 2
                  ? ranks.map((s, i) => (
                      <tr key={s.roll}>
                        <td>
                          {ranks.findIndex((r) => r.score === s.score) + 1}
                        </td>
                        {person(s)}
                        <td>{s.score}</td>
                      </tr>
                    ))
                  : people.map((s) => {
                      if (!tab) return <tr key={s.roll}>{person(s)}</tr>;
                      const records = items.filter(
                        (x) => x.roll === s.roll && x.kind === kind,
                      );
                      if (!records.length)
                        return tab === 4 && !all ? null : (
                          <tr key={s.roll}>
                            {person(s)}
                            <td colSpan={8}>No entries</td>
                          </tr>
                        );
                      return records.map((r) => {
                        const total = fees
                          .slice(0, 4)
                          .reduce((n, k) => n + r[k], 0);
                        if (tab === 4 && !all && total <= r.paid) return null;
                        return (
                          <tr key={r._id}>
                            {person(s)}
                            {tab === 1 && <td>{r.subject}</td>}
                            {[1, 4].includes(tab) &&
                              keys.map((k) => (
                                <td key={k}>
                                  {tab === 4 ? money(r[k]) : r[k]}
                                </td>
                              ))}
                            {tab === 4 && (
                              <>
                                <td>{money(total)}</td>
                                <td>{money(Math.max(0, total - r.paid))}</td>
                              </>
                            )}
                            {tab === 3 ? (
                              <>
                                <td>
                                  {r.title} ·{" "}
                                  <button
                                    disabled={busy}
                                    onClick={async () => {
                                      const popup = window.open(
                                        "about:blank",
                                        "_blank",
                                      );
                                      if (!popup)
                                        return err(
                                          "Allow pop-ups to view this file.",
                                        );
                                      popup.opener = null;
                                      try {
                                        const response = await fetch(
                                          api + "/" + r._id,
                                        );
                                        if (!response.ok) throw Error();
                                        const blob = await response.blob();
                                        const url = URL.createObjectURL(blob);
                                        popup.location.replace(url);
                                        setTimeout(
                                          () => URL.revokeObjectURL(url),
                                          120000,
                                        );
                                        if (!student && !r.verified)
                                          await send({
                                            kind: "review",
                                            id: r._id,
                                          });
                                      } catch {
                                        popup.close();
                                        err("Could not open the file.");
                                      }
                                    }}
                                  >
                                    {!student && !r.verified
                                      ? "Open and verify"
                                      : "Open file"}
                                  </button>
                                </td>
                                <td>
                                  {r.verified ? (
                                    <strong style={{ color: "#078044" }}>
                                      ✓ Verified
                                    </strong>
                                  ) : (
                                    "Pending"
                                  )}
                                </td>
                              </>
                            ) : (
                              admin && (
                                <td>
                                  <button onClick={() => E(r)}>Edit</button>
                                </td>
                              )
                            )}
                          </tr>
                        );
                      });
                    })}
              </tbody>
            </table>
            {tab === 4 &&
            !all &&
            !people.some((s) =>
              items.some(
                (r) =>
                  r.kind === "fees" &&
                  r.roll === s.roll &&
                  r.tuition + r.transport + r.hostel + r.other > r.paid,
              ),
            ) ? (
              <p>No outstanding fees.</p>
            ) : (
              !(tab === 2 ? ranks : people).length && (
                <p>No matching students.</p>
              )
            )}
          </article>
        ) : (
          <>
            {posts.map((r) => (
              <article key={r._id}>
                <small>
                  {dept} · {r.category || "Announcement"} ·{" "}
                  {new Date(r.created).toLocaleDateString("en-IN")}
                </small>
                <h2>{r.title}</h2>
                <p>{r.text}</p>
                {r.file && (
                  <a href={api + "/" + r._id} target="_blank" rel="noreferrer">
                    Open attachment
                  </a>
                )}
              </article>
            ))}
            {!posts.length && <article>No posts for {dept} yet.</article>}
          </>
        )}
        {admin && tab === 0 && (
          <article>
            <b>Department staff</b>
            <p>
              {items
                .filter((r) => r.kind === "staff")
                .map((s) => s.name)
                .join(", ") || "No staff linked"}
            </p>
          </article>
        )}
      </div>
    </div>
  );
}
