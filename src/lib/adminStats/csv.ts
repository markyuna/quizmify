import type { Locale } from "@/i18n/locales";

export type CsvValue = string | number | null;

/**
 * Spreadsheets run a cell starting with one of these as a formula, and names
 * and campaigns are written by strangers. A leading apostrophe makes it text.
 */
const FORMULA_START = /^[=+\-@\t\r]/;

function cell(value: CsvValue, delimiter: string, decimal: string): string {
  if (value === null) return "";
  if (typeof value === "number") return String(value).replace(".", decimal);
  const text = FORMULA_START.test(value) ? `'${value}` : value;
  return new RegExp(`["\\n\\r${delimiter}]`).test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/**
 * CSV that Excel opens correctly in the reader's language: French and Spanish
 * versions expect ";" between cells and a decimal comma. The byte order mark
 * makes it read accents as UTF-8.
 */
export function toCsv(rows: CsvValue[][], locale: Locale): string {
  const [delimiter, decimal] = locale === "en" ? [",", "."] : [";", ","];
  return `\uFEFF${rows.map((row) => row.map((value) => cell(value, delimiter, decimal)).join(delimiter)).join("\r\n")}\r\n`;
}
