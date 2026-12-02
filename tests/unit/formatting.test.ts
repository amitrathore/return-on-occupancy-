import { describe, expect, it } from "vitest";
import { currencyDigits, formatCurrency, formatNumber, formatPercent } from "@/lib/formatting";

describe("formatting", () => {
  it("formats ratios as percentages", () => {
    expect(formatPercent(0.06, { digits: 2 })).toBe("6.00%");
    expect(formatPercent(0.939815)).toBe("94.0%");
    expect(formatPercent(0.0056, { digits: 2, signed: true })).toBe("+0.56%");
  });

  it("formats currency using each currency's minor unit", () => {
    expect(formatCurrency(1234.5)).toBe("$1,234.50");
    expect(formatCurrency(1234.5, { currency: "JPY" })).toBe("¥1,235");
    expect(currencyDigits("JPY")).toBe(0);
    expect(currencyDigits("USD")).toBe(2);
  });

  it("formats compact headline figures", () => {
    expect(formatCurrency(2_400_000, { compact: true })).toBe("$2.4M");
    expect(formatCurrency(48_000_000, { compact: true })).toBe("$48M");
  });

  it("formats plain numbers", () => {
    expect(formatNumber(5000)).toBe("5,000");
  });
});
