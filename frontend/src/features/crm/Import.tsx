import { totals } from "../../../../shared/orders";
import Papa from "papaparse";
import { useMemo, useState } from "react";
import { Upload, Download, X } from "lucide-react";
import { blank, type Row } from "../../../../shared/data";
import { sections, getValue, putValue, validate } from "../../../../shared/fields";
import { singular } from "../../../../shared/modules";
const norm = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[ _%()-]/g, "");
const columns = (t: string) => Object.values(sections(t)).flat();
export function download(type: string, rows: Row[]) {
  const fields = columns(type);
  const csv = Papa.unparse(
    [
      fields.map((f) => f.label),
      ...rows.map((r) => fields.map((f) => getValue(r, f.key))),
    ],
    { escapeFormulae: true },
  );
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
  );
  link.download = type + (rows.length ? "" : " template") + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
type Props = {
  type: string;
  rows: Row[];
  owner: string;
  close: () => void;
  busy: boolean;
  commit: (a: Row[]) => void;
};
export function Importer({ type, rows, owner, close, busy, commit }: Props) {
  const [data, D] = useState<string[][]>([]),
    [mapping, M] = useState<string[]>([]),
    [error, E] = useState(""),
    [loading, L] = useState(false);
  const fields = useMemo(() => columns(type), [type]);
  async function load(file: File) {
    D([]);
    E("");
    L(true);
    try {
      if (file.size > 5000000) throw Error("Choose a CSV file under 5 MB.");
      const parsed = Papa.parse<string[]>(await file.text(), {
        skipEmptyLines: "greedy",
        delimitersToGuess: [",", ";", "\t"],
      });
      const a = parsed.data;
      if (
        parsed.errors.some((e) => e.type !== "Delimiter") ||
        a.length < 2 ||
        a.some((r) => r.length !== a[0].length)
      )
        throw Error("Use a header row and matching columns in every row.");
      if (a.length > 5001 || a[0].length > 100)
        throw Error("Import up to 5,000 records and 100 columns at once.");
      const aliases: Record<string, string> = {
        fullname: "name",
        subject: "name",
        sku: "source",
        price: "amount",
        description: "notes",
        vendorname: "company",
        emailaddress: "email",
        mobile: "phone",
        quantityinstock: "stock",
        [norm(singular(type) + " name")]: "name",
      };
      M(
        a[0].map(
          (h) =>
            fields.find(
              (f) =>
                [norm(f.label), norm(f.key)].includes(norm(h)) ||
                aliases[norm(h)] === f.key,
            )?.key || "",
        ),
      );
      D(a);
    } catch (e) {
      E(String(e));
    } finally {
      L(false);
    }
  }
  const check = useMemo(() => {
    const records: Row[] = [],
      issues: string[] = [];
    if (!data.length) return { records, issues };
    const used = mapping.filter(Boolean);
    if (!used.includes("name"))
      issues.push(
        "Map a column to " + fields.find((x) => x.key === "name")!.label + ".",
      );
    if (used.length !== new Set(used).size)
      issues.push("Map each destination field only once.");
    if (issues.length) return { records, issues };
    const poNums = new Set(
      rows
        .filter((x) => x.type === "Purchase Orders")
        .map((x) => x.source.toLowerCase()),
    );
    const codes = new Set(
      rows
        .filter((r) => r.type === "Products")
        .map((r) => r.source.trim().toLowerCase()),
    );
    for (let i = 1; i < data.length; i++) {
      let row: Row = { ...blank(type), details: { owner } };
      let issue = "";
      mapping.forEach((k, j) => {
        let v = data[i][j].trim();
        if (!k || !v) return;
        const f = fields.find((x) => x.key === k)!;
        if (
          f.kind === "number" &&
          (!/^\d+(\.\d+)?$/.test(v) || !Number.isFinite(Number(v)))
        )
          issue = "Invalid " + f.label;
        if (f.kind === "checkbox")
          v = /^(yes|true|1)$/i.test(v)
            ? "true"
            : /^(no|false|0)$/i.test(v)
              ? "false"
              : v;
        if (f.kind === "select")
          v = f.choices.find((x) => norm(x) === norm(v)) || v;
        if (f.kind === "date")
          v = v.replace(/^(\d\d)\/(\d\d)\/(\d{4})$/, "$3-$2-$1");
        row = putValue(row, k, v);
      });
      if (
        type === "Products" &&
        row.details?.active &&
        !used.includes("status")
      )
        row.status = row.details.active === "false" ? "Discontinued" : "Active";
      if (type === "Purchase Orders") {
        if (row.source && poNums.has(row.source.toLowerCase()))
          issue = "Duplicate PO number";
        poNums.add(row.source.toLowerCase());
        row.amount = totals(row).grand;
      }
      issue = issue || validate(row, fields);
      if (type === "Products" && row.source) {
        const code = row.source.trim().toLowerCase();
        if (codes.has(code)) issue = "Duplicate product code " + row.source;
        codes.add(code);
      }
      if (issue) issues.push("Row " + (i + 1) + " · " + issue);
      else records.push(row);
    }
    return { records, issues };
  }, [data, mapping, type, rows, owner, fields]);
  return (
    <article
      role="dialog"
      aria-label={"Import " + type}
      className="dialog importer"
    >
      <h2>
        Import {type}
        <button aria-label="Close" onClick={close}>
          <X />
        </button>
      </h2>
      <div className="importInner">
        <p>
          Choose a CSV with column headers. Import adds new records and leaves
          existing ones unchanged. Use YYYY-MM-DD or DD/MM/YYYY dates.
        </p>
        <div className="flex flex-wrap gap-4">
          <label className="primary">
            <Upload />
            Choose CSV
            <input
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              disabled={loading}
              onChange={(e) => {
                if (e.target.files?.[0]) load(e.target.files[0]);
                e.target.value = "";
              }}
            />
          </label>
          <button className="link" onClick={() => download(type, [])}>
            <Download />
            Download template
          </button>
        </div>
        {error && (
          <div role="alert" className="issue">
            {error}
          </div>
        )}
        {data.length > 0 && (
          <>
            <h3>Match columns</h3>
            <div className="mapping">
              {data[0].map((h, i) => (
                <label key={i}>
                  {h || "Column " + (i + 1)}
                  <select
                    value={mapping[i]}
                    onChange={(e) =>
                      M(mapping.map((x, j) => (i === j ? e.target.value : x)))
                    }
                  >
                    <option value="">Skip column</option>
                    {fields.map((f) => (
                      <option key={f.key} value={f.key}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            {check.issues.length > 0 ? (
              <div className="issue" role="alert">
                {check.issues.length} issues. Fix before importing.
                {check.issues.slice(0, 6).map((s, i) => (
                  <div key={i}>{s}</div>
                ))}
              </div>
            ) : (
              <>
                <h3>Preview · {check.records.length} new records</h3>
                <div className="overflow-auto">
                  <table>
                    <thead>
                      <tr>
                        {fields
                          .filter((f) => mapping.includes(f.key))
                          .map((f) => (
                            <th key={f.key}>{f.label}</th>
                          ))}
                      </tr>
                    </thead>
                    <tbody>
                      {check.records.slice(0, 5).map((r) => (
                        <tr key={r.id}>
                          {fields
                            .filter((f) => mapping.includes(f.key))
                            .map((f) => (
                              <td key={f.key}>
                                {getValue(r, f.key).slice(0, 90)}
                              </td>
                            ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}
      </div>
      <footer>
        <button onClick={close}>Cancel</button>
        <button
          className="primary"
          disabled={
            loading || busy || !!check.issues.length || !check.records.length
          }
          onClick={() => commit(check.records)}
        >
          Import {check.records.length}{" "}
          {check.records.length === 1 ? "record" : "records"}
        </button>
      </footer>
    </article>
  );
}
