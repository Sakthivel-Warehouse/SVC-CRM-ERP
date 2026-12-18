import { Items, Addresses } from "../inventory/Purchase";
import { totals } from "../../../../shared/orders";
import { useState } from "react";
import { ImagePlus, Trash2, Settings2, ArrowLeft, Check } from "lucide-react";
import { type Row } from "../../../../shared/data";
import { sections, getValue, putValue, validate } from "../../../../shared/fields";
import { singular } from "../../../../shared/modules";

async function thumbnail(file: File) {
  if (
    file.size > 10000000 ||
    !["image/jpeg", "image/png", "image/webp"].includes(file.type)
  )
    throw Error();
  const img = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 320 / Math.max(img.width, img.height));
  canvas.width = Math.max(1, img.width * scale);
  canvas.height = Math.max(1, img.height * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return canvas.toDataURL("image/webp", 0.75);
}

type Props = {
  workspace: string;
  initial: Row;
  rows: Row[];
  name: string;
  currency: string;
  busy: boolean;
  close: () => void;
  remove: () => void;
  convert: (r: Row) => void;
  commit: (r: Row, again: boolean) => void;
};
export function Editor({
  workspace,
  initial,
  rows,
  name,
  currency,
  busy,
  close,
  remove,
  convert,
  commit,
}: Props) {
  const t = initial.type,
    product = t === "Products",
    existing = rows.some((x) => x.id === initial.id);
  const [r, set] = useState<Row>({
      ...initial,
      details: { owner: name, ...initial.details },
    }),
    [error, warn] = useState(""),
    [upload, U] = useState(false),
    [layout, L] = useState(false);
  const parts = sections(t),
    fields = Object.values(parts).flat();
  const key = "svcLayout:" + workspace + ":" + t;
  const [panel, expand] = useState(false),
    [rules, configure] = useState<{ code?: boolean; stock?: boolean }>(() =>
      JSON.parse(localStorage.getItem(key + ":rules") || "{}"),
    );
  function rule(k: "stock" | "code", enabled: boolean) {
    const next = { ...rules, [k]: enabled };
    configure(next);
    localStorage.setItem(key + ":rules", JSON.stringify(next));
    warn("");
  }
  const low =
    rules.stock &&
    r.details?.stock &&
    r.details.reorder &&
    Number(r.details.stock) <= Number(r.details.reorder);
  const [views, V] = useState<{ name: string; hidden: string[] }[]>(() =>
    JSON.parse(localStorage.getItem(key + ":views") || "[]"),
  );
  const [view, select] = useState(
    localStorage.getItem(key + ":active") || "Standard View",
  );
  const [creating, create] = useState(false),
    [titleDraft, draft] = useState("");
  function activate(n: string, fields: string[]) {
    select(n);
    localStorage.setItem(key + ":active", n);
    toggle(fields);
  }
  function saveView() {
    const n = titleDraft.trim();
    if (
      !n ||
      ["Standard View", "Custom", ...views.map((v) => v.name)].some(
        (x) => x.toLowerCase() === n.toLowerCase(),
      )
    ) {
      warn("Enter a unique form name.");
      return;
    }
    const updated = [...views, { name: n, hidden }];
    localStorage.setItem(key + ":views", JSON.stringify(updated));
    V(updated);
    activate(n, hidden);
    draft("");
    create(false);
    L(false);
    warn("");
  }

  const [hidden, H] = useState<string[]>(() =>
    JSON.parse(
      localStorage.getItem(key) ||
        localStorage.getItem("svcLayout:" + t) ||
        "[]",
    ),
  );
  const title = (existing ? "Edit " : "Create ") + singular(t);
  function toggle(h: string[]) {
    H(h);
    localStorage.setItem(key, JSON.stringify(h));
  }
  return (
    <form
      className="recordPage"
      role="dialog"
      aria-label={title}
      onSubmit={(e) => {
        e.preventDefault();
        const row = { ...r, name: r.name.trim(), source: r.source.trim() };
        if (product && rules.code && !row.source) {
          warn("Product code is required by your form rules.");
          activate(
            "Custom",
            hidden.filter((k) => k !== "source"),
          );
          return;
        }
        if (t === "Purchase Orders") {
          row.amount = totals(row).grand;
          if (
            row.source &&
            rows.some(
              (x) =>
                x.type === t &&
                x.id !== row.id &&
                x.source.toLowerCase() === row.source.toLowerCase(),
            )
          ) {
            warn("PO number already exists.");
            return;
          }
        }
        const issue = validate(row, fields);
        if (issue) {
          warn(issue);
          return;
        }
        if (
          product &&
          row.source &&
          rows.some(
            (x) =>
              x.type === t &&
              x.id !== row.id &&
              x.source.trim().toLowerCase() === row.source.toLowerCase(),
          )
        ) {
          warn("Product code already exists.");
          return;
        }
        commit(
          row,
          (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ===
            "again",
        );
      }}
    >
      <div className="recordBar">
        <button type="button" aria-label="Back" onClick={close}>
          <ArrowLeft />
        </button>
        <h2>{title}</h2>
        <button type="button" className="link" onClick={() => L(!layout)}>
          <Settings2 />
          {layout ? "Done" : "Edit Page Layout"}
        </button>
        <div className="recordActions">
          {existing && (
            <button
              type="button"
              className="text-red-600"
              title="Delete"
              onClick={remove}
            >
              <Trash2 />
            </button>
          )}
          {existing && t === "Leads" && initial.status !== "Converted" && (
            <button
              type="button"
              className="secondary"
              onClick={() => {
                const msg = validate(r, fields);
                if (msg) warn(msg);
                else convert(r);
              }}
            >
              Convert lead
            </button>
          )}
          <button type="button" className="secondary" onClick={close}>
            Cancel
          </button>
          <button disabled={busy || upload} className="secondary" value="again">
            Save and New
          </button>
          <button disabled={busy || upload} className="primary" value="save">
            Save
          </button>
        </div>
        {product && low && (
          <div className="issue">Stock is at or below the reorder level.</div>
        )}
        {error && (
          <div className="issue" role="alert">
            {error}
          </div>
        )}
      </div>
      {product && (
        <>
          <button
            className="clientTab"
            type="button"
            aria-expanded={panel}
            onClick={() => expand(!panel)}
          >
            Client Script
          </button>
          {panel && (
            <article className="rulePanel">
              <h2>
                Product form rules
                <button type="button" onClick={() => expand(false)}>
                  Close
                </button>
              </h2>
              <p>
                These checks apply to this workspace’s product editor in this
                browser.
              </p>
              <label>
                <input
                  type="checkbox"
                  checked={!!rules.code}
                  onChange={(e) => rule("code", e.target.checked)}
                />
                Require product code
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={!!rules.stock}
                  onChange={(e) => rule("stock", e.target.checked)}
                />
                Warn at or below reorder level
              </label>
            </article>
          )}
        </>
      )}
      <article className="recordBody">
        {layout && (
          <div className="viewBar">
            <button
              type="button"
              className="secondary"
              onClick={() => create(true)}
            >
              Save as custom form
            </button>
            {creating && (
              <>
                <input
                  aria-label="Form name"
                  placeholder="Form name"
                  maxLength={50}
                  value={titleDraft}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      saveView();
                    }
                  }}
                  onChange={(e) => draft(e.target.value)}
                />
                <button type="button" className="primary" onClick={saveView}>
                  Save view
                </button>
              </>
            )}
          </div>
        )}
        {layout && (
          <section className="layoutOptions">
            <h3>Visible fields on this browser</h3>
            <button
              type="button"
              className="link"
              onClick={() => activate("Standard View", [])}
            >
              Restore standard view
            </button>
            <div>
              {fields
                .filter(
                  (x) =>
                    !["name", "time", "status", "date"].includes(x.key) &&
                    !(
                      t === "Purchase Orders" &&
                      (/^(billing|shipping)/.test(x.key) ||
                        ["amount", "company", "lines", "adjustment"].includes(
                          x.key,
                        ))
                    ),
                )
                .map((x) => (
                  <button
                    type="button"
                    key={x.key}
                    aria-pressed={!hidden.includes(x.key)}
                    onClick={() =>
                      activate(
                        "Custom",
                        hidden.includes(x.key)
                          ? hidden.filter((k) => k !== x.key)
                          : [...hidden, x.key],
                      )
                    }
                  >
                    {!hidden.includes(x.key) && <Check size={14} />}
                    {x.label}
                  </button>
                ))}
            </div>
          </section>
        )}
        {product && (
          <section>
            <h3>Product Image</h3>
            <div className="imageRow">
              <label className="photo">
                {r.image ? (
                  <img alt="Product" src={r.image} />
                ) : (
                  <ImagePlus size={27} />
                )}
                <input
                  aria-label="Upload product image"
                  disabled={upload}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    U(true);
                    warn("");
                    try {
                      const image = await thumbnail(file);
                      set((old) => ({ ...old, image }));
                    } catch {
                      warn(
                        "Select a valid JPG, PNG or WebP image up to 10 MB.",
                      );
                    } finally {
                      U(false);
                    }
                  }}
                />
              </label>
              {r.image ? (
                <button
                  type="button"
                  className="link"
                  onClick={() => set({ ...r, image: undefined })}
                >
                  Remove image
                </button>
              ) : (
                <small>{upload ? "Loading…" : "Upload JPG, PNG or WebP"}</small>
              )}
            </div>
          </section>
        )}
        {Object.entries(parts).map(([section, items]) => {
          if (t === "Purchase Orders" && section === "Address Information")
            return (
              <Addresses
                key={section}
                r={r}
                set={set}
                rows={rows}
                currency={currency}
              />
            );
          if (t === "Purchase Orders" && section === "Products")
            return (
              <Items
                key={section}
                r={r}
                set={set}
                rows={rows}
                currency={currency}
              />
            );
          const visible = items.filter(
            (x) =>
              !hidden.includes(x.key) ||
              (t === "Purchase Orders" && x.key === "company"),
          );
          return (
            visible.length > 0 && (
              <section key={section}>
                <h3>{section}</h3>
                <div className="recordFields">
                  {visible.map(({ key: k, kind, label, choices }) => {
                    const v = getValue(r, k);
                    const change = (value: string) => {
                      warn("");
                      const next = putValue(r, k, value);
                      if (product && k === "active")
                        next.status =
                          value === "true" ? "Active" : "Discontinued";
                      if (product && k === "status")
                        next.details = {
                          ...next.details,
                          active: String(value !== "Discontinued"),
                        };
                      set(next);
                    };
                    const suggestions =
                      k === "contact"
                        ? rows
                            .filter((r) => r.type === "Contacts")
                            .map((r) => r.name)
                        : k === "company"
                          ? rows
                              .filter(
                                (x) =>
                                  x.type ===
                                  (product || t === "Purchase Orders"
                                    ? "Vendors"
                                    : "Accounts"),
                              )
                              .map((x) => x.name)
                          : k === "owner" || k === "handler"
                            ? [name]
                            : k === "manufacturer"
                              ? rows
                                  .map((x) => x.details?.manufacturer || "")
                                  .filter(Boolean)
                              : choices;
                    return (
                      <label
                        key={k}
                        className={kind === "textarea" ? "description" : ""}
                      >
                        <span>
                          {label}
                          {k === "amount" ? " (" + currency + ")" : ""}
                        </span>
                        {kind === "textarea" ? (
                          <textarea
                            rows={4}
                            value={v}
                            onChange={(e) => change(e.target.value)}
                            maxLength={5000}
                          />
                        ) : kind === "select" ? (
                          <select
                            value={v}
                            onChange={(e) => change(e.target.value)}
                          >
                            {!choices.includes(v) && (
                              <option value={v}>
                                {v || "Select " + label}
                              </option>
                            )}{" "}
                            {choices
                              .filter(
                                (x) =>
                                  x !== "Converted" ||
                                  initial.status === "Converted",
                              )
                              .map((x) => (
                                <option key={x}>{x}</option>
                              ))}
                          </select>
                        ) : kind === "checkbox" ? (
                          <input
                            type="checkbox"
                            checked={v === "true"}
                            onChange={(e) => change(String(e.target.checked))}
                          />
                        ) : (
                          <input
                            aria-required={
                              k === "name" ||
                              (t === "Purchase Orders" && k === "company")
                            }
                            type={kind}
                            list={suggestions.length ? "list-" + k : undefined}
                            required={
                              ["name", "date", "time"].includes(k) ||
                              (t === "Purchase Orders" && k === "company")
                            }
                            maxLength={300}
                            min={kind === "number" ? 0 : undefined}
                            step={kind === "number" ? "any" : undefined}
                            value={v}
                            onChange={(e) => change(e.target.value)}
                          />
                        )}
                        {kind !== "select" && suggestions.length > 0 && (
                          <datalist id={"list-" + k}>
                            {[...new Set(suggestions)].map((x) => (
                              <option value={x} key={x} />
                            ))}
                          </datalist>
                        )}
                      </label>
                    );
                  })}
                </div>
              </section>
            )
          );
        })}
        {["Documents", "Social"].includes(t) &&
          /^https?:\/\//i.test(r.source) && (
            <a
              className="link"
              target="_blank"
              rel="noreferrer"
              href={r.source}
            >
              Open link
            </a>
          )}
        {t === "SalesInbox" && r.email && (
          <a
            className="link"
            href={
              "mailto:" +
              encodeURIComponent(r.email) +
              "?subject=" +
              encodeURIComponent(r.name) +
              "&body=" +
              encodeURIComponent(r.notes)
            }
          >
            Open email app
          </a>
        )}
        <div className="viewBar">
          Form views
          <select
            aria-label="Form views"
            value={view}
            onChange={(e) =>
              activate(
                e.target.value,
                views.find((v) => v.name === e.target.value)?.hidden || [],
              )
            }
          >
            <option>Standard View</option>
            {view === "Custom" && <option>Custom</option>}
            {views.map((v) => (
              <option key={v.name}>{v.name}</option>
            ))}
          </select>
          <button
            type="button"
            className="secondary"
            onClick={(e) => {
              L(true);
              create(true);
              e.currentTarget.closest("form")?.scrollTo(0, 0);
            }}
          >
            Create a custom form page
          </button>
          {views.some((v) => v.name === view) && (
            <button
              type="button"
              className="link"
              onClick={() => {
                if (!confirm("Delete this form view? Records will be kept."))
                  return;
                const a = views.filter((v) => v.name !== view);
                V(a);
                localStorage.setItem(key + ":views", JSON.stringify(a));
                activate("Standard View", []);
              }}
            >
              Delete view
            </button>
          )}
        </div>
      </article>
    </form>
  );
}
