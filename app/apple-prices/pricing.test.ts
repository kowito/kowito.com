import { describe, expect, it } from "vitest";
import { abroad, THAI_VAT_PERCENT } from "./data";
import { baseModels, cheapestAbroad, thai, thbPrice } from "./pricing";

describe("cheapestAbroad", () => {
  it.each(["shelf", "refund", "landed"] as const)("is never beaten by another store (%s)", (mode) => {
    for (const v of baseModels) {
      const best = cheapestAbroad(v, mode)!;
      for (const c of abroad) expect(thbPrice(v, {}, c, mode) ?? Infinity).toBeGreaterThanOrEqual(best.thb);
    }
  });

  it("measures the difference against the Thai price", () => {
    for (const v of baseModels) {
      const best = cheapestAbroad(v, "refund")!;
      expect(best.diff).toBeCloseTo(best.thb / thbPrice(v, {}, thai, "refund")! - 1);
    }
  });

  it("charges Thai VAT on the shelf price, not the refunded one", () => {
    for (const v of baseModels) {
      const { country } = cheapestAbroad(v, "landed")!;
      const vat = thbPrice(v, {}, country, "landed")! - thbPrice(v, {}, country, "refund")!;
      expect(vat).toBeCloseTo((thbPrice(v, {}, country, "shelf")! * THAI_VAT_PERCENT) / 100);
    }
  });
});

it("lists each base model once", () => {
  expect(new Set(baseModels.map((v) => v.id)).size).toBe(baseModels.length);
  expect(baseModels.filter((v) => v.device !== "iphone").map((v) => `${v.device} ${v.size ?? ""}`.trim())).toEqual([
    "macbook-pro 14inch",
    "macbook-pro 16inch",
    "mac-mini",
  ]);
});
