import {
  abroad,
  configPrice,
  countries,
  defaultPick,
  optionLabel,
  THAI_IMPORT_VAT,
  variants,
  type Country,
  type OptionGroup,
  type Picks,
  type Variant,
} from "./data";

/** What a price includes: the shelf price, minus any tourist refund, plus Thai VAT when declared. */
export type Mode = "shelf" | "refund" | "landed";

export const thai = countries.find((c) => c.code === "TH")!;

export const groupsOf = (v: Variant) => Object.keys(v.options) as OptionGroup[];

/** Price in baht under the chosen mode, or null when that store doesn't sell the configuration. */
export function thbPrice(v: Variant, picks: Picks, country: Country, mode: Mode): number | null {
  const local = configPrice(v, picks, country.code);
  if (local == null) return null;
  const shelf = local * country.thbPerUnit;
  if (country.code === "TH" || mode === "shelf") return shelf;
  const refunded = shelf * (1 - country.touristRefund);
  // Customs values the goods at the receipt price; the tourist refund only arrives after departure.
  return mode === "refund" ? refunded : refunded + shelf * THAI_IMPORT_VAT;
}

/** Difference from the Thai price as a fraction: -0.08 means 8% cheaper than Thailand. */
export function diffFromThai(v: Variant, picks: Picks, country: Country, mode: Mode): number | null {
  const there = thbPrice(v, picks, country, mode);
  const home = thbPrice(v, picks, thai, mode);
  if (there == null || home == null) return null;
  return there / home - 1;
}

export const baht = (n: number) => `฿${Math.round(n).toLocaleString("en-US")}`;

export const percent = (d: number) => {
  const p = Math.round(d * 100);
  if (p === 0) return "±0%";
  return `${p > 0 ? "+" : "−"}${Math.abs(p)}%`;
};

/** Chips describing a configuration, e.g. ["24GB memory", "1TB SSD", "Standard display"]. */
export function specChips(v: Variant, picks: Picks) {
  return groupsOf(v).map((g) => {
    const label = optionLabel(g, picks[g] ?? defaultPick(v, g));
    if (g === "memory") return `${label} memory`;
    if (g === "storage" && v.device !== "iphone") return `${label} SSD`;
    return label;
  });
}

export interface Best {
  country: Country;
  thb: number;
  /** Against the Thai price: -0.04 is 4% cheaper. */
  diff: number;
}

/** The cheapest store outside Thailand for a variant's base configuration. */
export function cheapestAbroad(v: Variant, mode: Mode): Best | null {
  let best: Best | null = null;
  for (const country of abroad) {
    const thb = thbPrice(v, {}, country, mode);
    const diff = diffFromThai(v, {}, country, mode);
    if (thb != null && diff != null && (!best || thb < best.thb)) best = { country, thb, diff };
  }
  return best;
}

/** The entry model of each Mac size and every iPhone, where Thailand and at least one other store sell it. */
export const baseModels = variants.filter(
  (v, i) =>
    v.price.TH != null &&
    cheapestAbroad(v, "shelf") &&
    (v.device === "iphone" || variants.findIndex((o) => o.device === v.device && o.size === v.size && o.price.TH != null) === i),
);
