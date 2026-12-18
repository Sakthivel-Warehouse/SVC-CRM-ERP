import { Plus, Trash2 } from "lucide-react";
import { addresses, lines, newLine, calc, totals, type Line } from "../../../../shared/orders";
import type { Row } from "../../../../shared/data";
import "../../styles/purchase.css";
type Props = { r: Row; rows: Row[]; set: (r: Row) => void; currency: string };
export function Addresses({ r, set }: Props) {
  const d = r.details || {};
  function copy(to: string, from?: string) {
    const next = { ...d };
    for (const k in addresses) next[to + k] = from ? d[from + k] || "" : "";
    set({ ...r, details: next });
  }
  return (
    <section>
      <div className="poHead">
        <h3>Address Information</h3>
        <button
          type="button"
          className="secondary"
          title="Copy billing to shipping"
          onClick={() => copy("shipping", "billing")}
        >
          Copy Address → Shipping
        </button>
      </div>
      <div className="addressGrid">
        {["Billing", "Shipping"].map((label) => {
          const prefix = label.toLowerCase();
          return (
            <fieldset key={prefix}>
              <legend>{label} Address</legend>
              {Object.entries(addresses).map(([k, title]) => {
                const key = prefix + k,
                  geo = k === "Latitude" || k === "Longitude";
                return (
                  <label key={k}>
                    {title}
                    <input
                      aria-label={label + " " + title}
                      maxLength={300}
                      type={geo ? "number" : "text"}
                      step={geo ? "any" : undefined}
                      list={
                        k === "Country"
                          ? "countries"
                          : k === "State"
                            ? "states"
                            : undefined
                      }
                      value={d[key] || ""}
                      onChange={(e) =>
                        set({ ...r, details: { ...d, [key]: e.target.value } })
                      }
                    />
                  </label>
                );
              })}
              <button
                type="button"
                className="link"
                onClick={() => copy(prefix)}
              >
                Clear All
              </button>
            </fieldset>
          );
        })}
      </div>
      <datalist id="countries">
        {[
          "India",
          "United States",
          "United Kingdom",
          "Singapore",
          "Australia",
          "United Arab Emirates",
          "Canada",
        ].map((x) => (
          <option key={x}>{x}</option>
        ))}
      </datalist>
      <datalist id="states">
        {[
          "Tamil Nadu",
          "Karnataka",
          "Kerala",
          "Maharashtra",
          "Andhra Pradesh",
          "Telangana",
          "Delhi",
          "Gujarat",
        ].map((x) => (
          <option key={x}>{x}</option>
        ))}
      </datalist>
    </section>
  );
}
export function Items({ r, rows, set, currency }: Props) {
  const a = lines(r),
    products = rows.filter((x) => x.type === "Products"),
    summary = totals(r);
  function save(items: Line[]) {
    set({ ...r, details: { ...r.details, lines: JSON.stringify(items) } });
  }
  function update(i: number, k: keyof Line, v: string) {
    const next = { ...a[i], [k]: v };
    if (k === "product") {
      const p = products.find(
        (x) => x.name === v || (x.source && x.source === v),
      );
      if (p) {
        next.product = p.name;
        next.price = String(p.amount);
        next.tax = p.details?.taxable === "false" ? "0" : p.details?.tax || "0";
      }
    }
    save(a.map((l, j) => (j === i ? next : l)));
  }
  const labels = {
    product: "Product",
    qty: "Quantity",
    price: "Unit Price",
    discount: "Discount",
    tax: "Tax (%)",
  };
  return (
    <section>
      <h3>Products · {currency}</h3>
      <datalist id="products">
        {products.map((p) => (
          <option value={p.name} key={p.id}>
            {p.source}
          </option>
        ))}
      </datalist>
      {a.map((l, i) => (
        <div key={i} className="poRow">
          {(Object.keys(labels) as (keyof Line)[]).map((k) => (
            <label key={k}>
              {labels[k]}
              <input
                aria-label={labels[k] + " " + (i + 1)}
                type={k === "product" ? "text" : "number"}
                maxLength={300}
                required
                min={k === "qty" ? 0.001 : 0}
                max={k === "tax" ? 100 : undefined}
                step={k === "qty" ? "any" : 0.01}
                list={k === "product" ? "products" : undefined}
                value={l[k]}
                onChange={(e) => update(i, k, e.target.value)}
              />
            </label>
          ))}
          <label>
            Amount<output>{(calc(l).total / 100).toFixed(2)}</output>
          </label>
          <button
            disabled={a.length <= 1}
            type="button"
            aria-label={"Remove row " + (i + 1)}
            onClick={() => save(a.filter((_, j) => i !== j))}
          >
            <Trash2 />
          </button>
        </div>
      ))}
      <div className="poTotals">
        <button
          type="button"
          className="secondary"
          disabled={a.length >= 100}
          onClick={() => save([...a, newLine()])}
        >
          <Plus />
          Add row
        </button>
        <div>
          {["Sub Total", "Discount", "Tax", "Adjustment", "Grand Total"].map(
            (label, i) => (
              <label key={label}>
                {label} ({currency})
                {i === 3 ? (
                  <input
                    type="number"
                    step="0.01"
                    value={r.details?.adjustment || ""}
                    onChange={(e) =>
                      set({
                        ...r,
                        details: { ...r.details, adjustment: e.target.value },
                      })
                    }
                  />
                ) : (
                  <output>
                    {[
                      summary.subtotal,
                      summary.discount,
                      summary.tax,
                      0,
                      summary.grand,
                    ][i].toFixed(2)}
                  </output>
                )}
              </label>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
