#!/usr/bin/env node
/**
 * Build downloadable resources:
 *   - Framework overview PDF (printed from /internal/resource/framework-overview)
 *   - Occupancy financial model XLSX (live formulas, verified with HyperFormula)
 *
 *   node scripts/build-resources.mjs
 */
import { execSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { chromium } from "playwright";
import ExcelJS from "exceljs";
import { HyperFormula } from "hyperformula";

const OUT = "public/downloads";
mkdirSync(OUT, { recursive: true });

// ---------------------------------------------------------------------------
// Excel model. Each sheet is rows of [label, value-or-formula, format, note].
// ---------------------------------------------------------------------------
const PCT = "0.0%";
const PCT2 = "0.00%";
const USD = '"$"#,##0';
const NUM = "#,##0";

const inputs = [
  ["Return on Occupancy: occupancy financial model", null],
  ["Inputs (edit the blue cells)", null],
  ["Available units", 1000, NUM, "Occupiable units available all year"],
  ["Asking rent per unit per month", 1800, USD, "The business's own asking rate (reference rate)"],
  ["Physical occupancy", 0.955, PCT, "Occupied unit-time ÷ available unit-time"],
  ["Rate realization", 0.99, PCT, "Billed revenue ÷ (occupied unit-time × asking rate)"],
  ["Credit realization", 0.994, PCT, "Collected revenue ÷ billed revenue"],
  ["Ancillary revenue (annual)", 0, USD, "Parking, storage, fees and services"],
  ["Property operating expenses (annual)", 9500000, USD, "Excluding debt service, depreciation, capex and income tax"],
  ["Self-managed? (1 = yes, 0 = no)", 0, "0", "If yes, a market management fee is imputed"],
  ["Market management fee (% of revenue)", 0.03, PCT, "Used only for self-managed assets"],
  ["Invested capital, beginning of year (cost)", 180000000, USD, "Gross undepreciated cost basis"],
  ["Invested capital, end of year (cost)", 180000000, USD, ""],
  ["Cost of capital", 0.055, PCT, "Unlevered, for ROO spread"],
  ["Depreciation (annual)", 4000000, USD, "Enterprise lens only"],
  ["Corporate overhead (annual)", 800000, USD, "Enterprise lens only"],
  ["Operating tax rate", 0.21, PCT, "Enterprise lens only"],
  ["Net operating invested capital", 160000000, USD, "Enterprise lens capital"],
];
const I = (row) => `Inputs!B${row}`; // 1-based rows

const model = [
  ["Return on Occupancy: model", null],
  ["Revenue", null],
  ["Potential revenue", `=${I(3)}*${I(4)}*12`, USD, "Units × asking rent × 12"],
  ["Less: vacancy loss", `=-B3*(1-${I(5)})`, USD, ""],
  ["Less: concessions and discounts", `=-B3*${I(5)}*(1-${I(6)})`, USD, ""],
  ["Less: credit loss", `=-B3*${I(5)}*${I(6)}*(1-${I(7)})`, USD, ""],
  ["Realized occupancy revenue", "=SUM(B3:B6)", USD, ""],
  ["Ancillary revenue", `=${I(8)}`, USD, ""],
  ["Total realized revenue", "=B7+B8", USD, ""],
  ["Operating result", null],
  ["Property operating expenses", `=-${I(9)}`, USD, ""],
  ["Imputed management fee", `=IF(${I(10)}=1,-B9*${I(11)},0)`, USD, "Self-managed assets only"],
  ["Net operating income (NOI)", "=B9+B11+B12", USD, ""],
  ["Capital", null],
  ["Average invested capital", `=(${I(12)}+${I(13)})/2`, USD, ""],
  ["The occupancy equation", null],
  ["Margin", "=B13/B9", PCT, "NOI ÷ total realized revenue"],
  ["Economic Occupancy", "=B7/B3", PCT, "Realized occupancy revenue ÷ potential revenue"],
  ["Ancillary factor (1 + a)", "=1+B8/B7", "0.000", "1 + ancillary ÷ occupancy revenue"],
  ["Capacity Yield", "=B3/B15", PCT, "Potential revenue ÷ invested capital"],
  ["Asset Return on Occupancy", '=IF(B15>0,B13/B15,"n/m")', PCT2, "NOI ÷ average invested capital"],
  ["Check: product of factors", "=B17*B18*B19*B20", PCT2, "Equals Asset ROO"],
  ["ROO spread over cost of capital", `=IF(B15>0,B21-${I(14)},"n/m")`, PCT2, ""],
  ["Economic profit", '=IF(B15>0,B23*B15,"n/m")', USD, "ROO spread × invested capital"],
  ["Enterprise lens", null],
  ["EBIT", `=B13-${I(15)}-${I(16)}`, USD, "NOI − depreciation − corporate overhead"],
  ["NOPAT", `=B26*(1-${I(17)})`, USD, ""],
  ["Enterprise Return on Occupancy", `=IF(${I(18)}>0,B27/${I(18)},"n/m")`, PCT2, "NOPAT ÷ net operating invested capital"],
];

const scen = [
  ["Scenario", "Baseline", "Buy occupancy", "Optimize"],
  ["Physical occupancy", 0.955, 0.99, 0.97],
  ["Rate realization", 0.99, 0.969145, 1.011104],
  ["Credit realization", 0.994, 0.994, 0.996],
  ["Operating expenses", 9500000, 10100000, 9300000],
  ["Potential revenue", ...["B", "C", "D"].map(() => `=${I(3)}*${I(4)}*12`)],
  ["Realized revenue", ...["B", "C", "D"].map((c) => `=${c}6*${c}2*${c}3*${c}4`)],
  ["NOI", ...["B", "C", "D"].map((c) => `=${c}7-${c}5`)],
  ["Margin", ...["B", "C", "D"].map((c) => `=${c}8/${c}7`)],
  ["Economic Occupancy", ...["B", "C", "D"].map((c) => `=${c}7/${c}6`)],
  ["Capacity Yield", ...["B", "C", "D"].map((c) => `=${c}6/((${I(12)}+${I(13)})/2)`)],
  ["Asset ROO", ...["B", "C", "D"].map((c) => `=${c}9*${c}10*${c}11`)],
];

const eoSteps = [0.9, 0.92, 0.94, 0.96, 0.98, 1.0];
const mSteps = [0.45, 0.5, 0.55, 0.6];
const sens = [
  ["Asset ROO by Margin (rows) and Economic Occupancy (columns), at the model's Capacity Yield", null],
  ["Margin \\ Economic Occupancy", ...eoSteps],
  ...mSteps.map((m, i) => [m, ...eoSteps.map((_, j) => `=$A${i + 3}*${String.fromCharCode(66 + j)}$2*Model!$B$20`)]),
];

// --- Verify formulas with HyperFormula before writing the file. ---
const toHF = (rows, cols = 2) => rows.map((r) => r.slice(0, cols).map((v) => (v === undefined ? null : v)));
const hf = HyperFormula.buildFromSheets(
  {
    Inputs: toHF(inputs),
    Model: toHF(model),
    Scenarios: scen,
    Sensitivity: sens.map((r) => r.map((v) => v ?? null)),
  },
  { licenseKey: "gpl-v3" },
);
const v = (sheet, addr) => {
  const col = addr.charCodeAt(0) - 65;
  const row = Number(addr.slice(1)) - 1;
  return hf.getCellValue({ sheet: hf.getSheetId(sheet), col, row });
};
const close = (a, b, tol = 5e-5) => typeof a === "number" && Math.abs(a - b) <= tol;
const checks = [
  ["Potential revenue", v("Model", "B3"), 21600000, 0.5],
  ["Economic Occupancy", v("Model", "B18"), 0.939777, 1e-5],
  ["Asset ROO", v("Model", "B21"), 0.06, 1e-4],
  ["Factor product = ROO", (v("Model", "B22") ?? 0) - (v("Model", "B21") ?? 1), 0, 1e-12],
  ["Enterprise ROO", v("Model", "B28"), 0.0296, 1e-4],
  ["Scenario: buy occupancy ROO", v("Scenarios", "C12"), 0.058333, 1e-4],
  ["Scenario: optimize ROO", v("Scenarios", "D12"), 0.065556, 1e-4],
  ["Sensitivity: 55% margin × 94% EO", v("Sensitivity", "D5"), 0.55 * 0.94 * 0.12, 1e-9],
];
let failed = false;
for (const [name, got, want, tol] of checks) {
  const ok = close(got, want, tol);
  if (!ok) failed = true;
  console.log(`  ${ok ? "✓" : "✗"} ${name}: ${got}`);
}
if (failed) throw new Error("Spreadsheet formula verification failed");

// --- Write the workbook. ---
const wb = new ExcelJS.Workbook();
wb.creator = "returnonoccupancy.com";
wb.title = "Return on Occupancy: occupancy financial model";
wb.calcProperties.fullCalcOnLoad = true;
const evergreen = "FF102B2B";
const head = (ws, row) => {
  ws.getRow(row).font = { bold: true, color: { argb: "FFFFFFFF" } };
  ws.getRow(row).fill = { type: "pattern", pattern: "solid", fgColor: { argb: evergreen } };
};
const writeSheet = (name, rows, inputSheet = false) => {
  const ws = wb.addWorksheet(name, { views: [{ showGridLines: false }] });
  ws.columns = [{ width: 46 }, { width: 18 }, { width: 4 }, { width: 60 }];
  rows.forEach(([label, value, fmt, note], i) => {
    const r = ws.getRow(i + 1);
    r.getCell(1).value = label;
    if (value === null) {
      r.font = { bold: true, color: { argb: evergreen }, size: i === 0 ? 14 : 11 };
      return;
    }
    const cell = r.getCell(2);
    cell.value = typeof value === "string" && value.startsWith("=") ? { formula: value.slice(1) } : value;
    if (fmt) cell.numFmt = fmt;
    if (inputSheet) {
      cell.font = { color: { argb: "FF1F4E9E" }, bold: true };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEEF3F1" } };
    }
    if (note) r.getCell(4).value = note;
    r.getCell(4).font = { italic: true, color: { argb: "FF5E6B68" } };
  });
  return ws;
};
const readme = wb.addWorksheet("Read me", { views: [{ showGridLines: false }] });
readme.columns = [{ width: 110 }];
[
  "Return on Occupancy: occupancy financial model",
  "",
  "ROO = Margin × Economic Occupancy × Capacity Yield = NOI ÷ average invested capital (Asset lens).",
  "Edit the blue cells on the Inputs sheet. Every other figure is a live formula.",
  "Model: potential revenue to NOI, the three factors, ROO, ROO spread, economic profit and Enterprise ROO.",
  "Scenarios: baseline, 'buy occupancy' (concessions to fill units) and 'optimize' (pricing and retention), from the book.",
  "Sensitivity: Asset ROO across Margin and Economic Occupancy at your Capacity Yield.",
  "",
  "Definitions follow the Return on Occupancy methodology, version 1.0: returnonoccupancy.com/framework/return-on-occupancy",
  "© 2026 Amit Rathore. returnonoccupancy.com",
].forEach((t, i) => {
  readme.getRow(i + 1).getCell(1).value = t;
  if (i === 0) readme.getRow(1).font = { bold: true, size: 14, color: { argb: evergreen } };
});
writeSheet("Inputs", inputs, true);
writeSheet("Model", model);
const ws = wb.addWorksheet("Scenarios", { views: [{ showGridLines: false }] });
ws.columns = [{ width: 28 }, { width: 18 }, { width: 18 }, { width: 18 }];
const fmts = [null, PCT, PCT, PCT, USD, USD, USD, USD, PCT, PCT, PCT, PCT2];
scen.forEach((row, i) => {
  row.forEach((val, j) => {
    const c = ws.getRow(i + 1).getCell(j + 1);
    c.value = typeof val === "string" && val.startsWith("=") ? { formula: val.slice(1) } : val;
    if (j > 0 && fmts[i]) c.numFmt = fmts[i];
  });
});
head(ws, 1);
const ss = wb.addWorksheet("Sensitivity", { views: [{ showGridLines: false }] });
ss.columns = [{ width: 30 }, ...eoSteps.map(() => ({ width: 12 }))];
sens.forEach((row, i) => {
  row.forEach((val, j) => {
    if (val === null) return;
    const c = ss.getRow(i + 1).getCell(j + 1);
    c.value = typeof val === "string" && val.startsWith("=") ? { formula: val.slice(1) } : val;
    if (i >= 1 && (j > 0 || i > 1)) c.numFmt = i === 1 || j === 0 ? PCT : PCT2;
  });
});
ss.getRow(1).font = { bold: true, color: { argb: evergreen } };
head(ss, 2);
await wb.xlsx.writeFile(`${OUT}/occupancy-financial-model-v1.0.xlsx`);
console.log(`  ${OUT}/occupancy-financial-model-v1.0.xlsx`);

// ---------------------------------------------------------------------------
// Framework overview PDF
// ---------------------------------------------------------------------------
const env = { ...process.env, ROO_EDITION: "true", ROO_OUT_DIR: "dist-edition" };
execSync("npx astro build", { env, stdio: "ignore" });
const server = spawn("npx", ["astro", "preview", "--port", "4331", "--ignore-lock"], { env, stdio: "ignore" });
const url = "http://localhost:4331/internal/resource/framework-overview";
for (let i = 0; i < 60; i++) {
  try {
    if ((await fetch(url)).ok) break;
  } catch {}
  await new Promise((r) => setTimeout(r, 500));
}
const executablePath = existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
try {
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: `${OUT}/roo-framework-overview-v1.0.pdf`, format: "Letter", printBackground: true, preferCSSPageSize: true });
  console.log(`  ${OUT}/roo-framework-overview-v1.0.pdf`);
} finally {
  await browser.close();
  server.kill();
  rmSync("dist-edition", { recursive: true, force: true });
}
