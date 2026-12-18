import type { Row } from "./data";
export const addresses = {
  Country: "Country / Region",
  Building: "Flat / House No. / Building / Apartment Name",
  Street: "Street Address",
  City: "City",
  State: "State / Province",
  Postal: "Zip / Postal Code",
  Latitude: "Latitude",
  Longitude: "Longitude",
};
export type Line = {
  product: string;
  qty: string;
  price: string;
  discount: string;
  tax: string;
};
export function newLine(): Line {
  return { product: "", qty: "1", price: "0", discount: "0", tax: "0" };
}
export function lines(r: Row): Line[] {
  if (!r.details?.lines)
    return [
      {
        ...newLine(),
        price: String(r.amount),
        product: r.amount ? r.name : "",
      },
    ];
  try {
    const a = JSON.parse(r.details.lines);
    if (
      Array.isArray(a) &&
      a.length &&
      a.length <= 100 &&
      a.every(
        (l) =>
          l &&
          Object.keys(newLine()).every(
            (k) => typeof l[k] === "string" && l[k].length <= 300,
          ),
      )
    )
      return a;
  } catch {}
  return [];
}
const cents = (x: number) => Math.round((x + Number.EPSILON) * 100);
export function calc(l: Line) {
  const gross = cents(+l.qty * Number(l.price)),
    discount = cents(+l.discount),
    tax = Math.round(((gross - discount) * Number(l.tax)) / 100);
  return { gross, discount, tax, total: gross - discount + tax };
}
export function totals(r: Row) {
  const items = lines(r).map(calc);
  const sum = (key: keyof ReturnType<typeof calc>) =>
    items.reduce((a, i) => a + i[key], 0) / 100;
  return {
    subtotal: sum("gross"),
    discount: sum("discount"),
    tax: sum("tax"),
    grand:
      (cents(sum("total")) + cents(Number(r.details?.adjustment || 0))) / 100,
  };
}
export function orderError(r: Row) {
  if (!r.company.trim()) return "Vendor Name is required";
  if (r.details?.due && r.details.due < r.date)
    return "Due date must be on or after PO date";
  for (const side of ["billing", "shipping"])
    for (const coord of ["Latitude", "Longitude"]) {
      const v = r.details?.[side + coord];
      if (
        v &&
        (!Number.isFinite(+v) ||
          Math.abs(+v) > (coord === "Latitude" ? 90 : 180))
      )
        return "Invalid " + side + " " + coord;
    }
  if (!lines(r).length) return "Provide 1–100 valid product lines";
  for (const l of lines(r)) {
    if (!l.product.trim()) return "Enter a product for each row";
    if (
      ![l.qty, l.price, l.tax, l.discount].every((x) =>
        /^\d+(\.\d+)?$/.test(x),
      ) ||
      +l.qty <= 0 ||
      +l.tax > 100 ||
      calc(l).discount > calc(l).gross
    )
      return "Check quantity, price, discount and tax on each row";
  }
  const { grand } = totals(r);
  if (!Number.isSafeInteger(cents(grand)) || grand < 0)
    return "Check adjustment and grand total";
  return "";
}
