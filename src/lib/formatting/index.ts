/**
 * Presentation formatting for financial values (methodology §3.3).
 * The engine works in ratios and unrounded numbers; rounding happens only here.
 */

export const DEFAULT_LOCALE = "en-US";
export const DEFAULT_CURRENCY = "USD";

export interface PercentOptions {
  /** Decimal places. Methodology default: 1 for factors, 2 for ROO. */
  digits?: number;
  locale?: string;
  /** Prefix positive values with "+" (for changes). */
  signed?: boolean;
}

/** 0.06 -> "6.00%". */
export function formatPercent(ratio: number, opts: PercentOptions = {}): string {
  const digits = opts.digits ?? 1;
  return new Intl.NumberFormat(opts.locale ?? DEFAULT_LOCALE, {
    style: "percent",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    signDisplay: opts.signed ? "exceptZero" : "auto",
  }).format(ratio);
}

export interface CurrencyOptions {
  currency?: string;
  locale?: string;
  /** "$2.4M" style for headline figures. */
  compact?: boolean;
  /** Override fraction digits; defaults to the currency's minor unit (e.g. 2 for USD, 0 for JPY). */
  digits?: number;
  signed?: boolean;
}

/**
 * Formats an amount in the given currency. Selecting a currency only changes
 * formatting; it never converts amounts between currencies.
 */
export function formatCurrency(value: number, opts: CurrencyOptions = {}): string {
  const base: Intl.NumberFormatOptions = {
    style: "currency",
    currency: opts.currency ?? DEFAULT_CURRENCY,
    signDisplay: opts.signed ? "exceptZero" : "auto",
  };
  if (opts.compact) {
    base.notation = "compact";
    base.minimumFractionDigits = 0;
    base.maximumFractionDigits = opts.digits ?? 1;
  } else if (opts.digits !== undefined) {
    base.minimumFractionDigits = opts.digits;
    base.maximumFractionDigits = opts.digits;
  }
  return new Intl.NumberFormat(opts.locale ?? DEFAULT_LOCALE, base).format(value);
}

/** Minor-unit digits for a currency (USD 2, JPY 0, KWD 3). */
export function currencyDigits(currency: string, locale = DEFAULT_LOCALE): number {
  return new Intl.NumberFormat(locale, { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
}

/** Plain number with grouping, e.g. 5000 -> "5,000". */
export function formatNumber(value: number, digits = 0, locale = DEFAULT_LOCALE): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}
