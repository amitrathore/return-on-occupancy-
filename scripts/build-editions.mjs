#!/usr/bin/env node
/**
 * Build the formal book editions (PDF and EPUB) from the same source as the site.
 *
 *   node scripts/build-editions.mjs
 *
 * 1. Builds the site with ROO_EDITION=true into dist-edition/ (adds the
 *    whole-book print page at /internal/edition/<version>).
 * 2. Prints it to PDF (6 × 9 in) with Chromium: cover + numbered body, merged.
 * 3. Extracts each chapter as XHTML in the browser (MathML formulas) and
 *    packages an EPUB 3.
 * Output: public/downloads/return-on-occupancy-v<version>.{pdf,epub}
 */
import { execSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { chromium } from "playwright";
import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";

const VERSION = "0.1";
const DATE = "2026-12-02";
const OUT = "public/downloads";
const PORT = 4330;
const env = { ...process.env, ROO_EDITION: "true", ROO_OUT_DIR: "dist-edition" };

console.log("Building edition site…");
execSync("npx astro build", { env, stdio: "inherit" });

const server = spawn("npx", ["astro", "preview", "--port", String(PORT), "--ignore-lock"], { env, stdio: "ignore" });
const base = `http://localhost:${PORT}/internal/edition/${VERSION}`;
for (let i = 0; i < 60; i++) {
  try {
    if ((await fetch(base)).ok) break;
  } catch {}
  await new Promise((r) => setTimeout(r, 500));
}

const executablePath = existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
mkdirSync(OUT, { recursive: true });

try {
  // ---------- PDF ----------
  const page = await browser.newPage();
  const print = async (part, opts) => {
    await page.goto(`${base}?part=${part}`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    return page.pdf({ width: "6in", height: "9in", printBackground: true, preferCSSPageSize: true, ...opts });
  };
  console.log("Printing PDF…");
  const cover = await print("cover", {});
  const body = await print("body", {
    displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate:
      '<div style="width:100%;font:7pt Helvetica,Arial,sans-serif;color:#5e6b68;padding:0 0.7in;display:flex;justify-content:space-between"><span>Return on Occupancy</span><span class="pageNumber"></span></div>',
  });
  const pdf = await PDFDocument.create();
  for (const src of [cover, body]) {
    const doc = await PDFDocument.load(src);
    (await pdf.copyPages(doc, doc.getPageIndices())).forEach((p) => pdf.addPage(p));
  }
  pdf.setTitle("Return on Occupancy: Engineering Financial Outcomes in the Occupancy Economy");
  pdf.setAuthor("Amit Rathore");
  pdf.setSubject(`Edition ${VERSION}, ${DATE}`);
  pdf.setCreator("returnonoccupancy.com");
  pdf.setProducer("returnonoccupancy.com");
  pdf.setCreationDate(new Date(`${DATE}T00:00:00Z`));
  pdf.setModificationDate(new Date(`${DATE}T00:00:00Z`));
  const pdfPath = `${OUT}/return-on-occupancy-v${VERSION}.pdf`;
  writeFileSync(pdfPath, await pdf.save());
  console.log(`  ${pdfPath}: ${pdf.getPageCount()} pages`);

  // ---------- EPUB ----------
  console.log("Packaging EPUB…");
  const coverPage = await browser.newPage({ viewport: { width: 600, height: 900 }, deviceScaleFactor: 2.6667 });
  await coverPage.goto(`${base}?part=cover`, { waitUntil: "networkidle" });
  await coverPage.evaluate(() => document.fonts.ready);
  const coverPng = await coverPage.locator(".cover").screenshot({ type: "png" });

  await page.goto(`${base}?part=body`, { waitUntil: "networkidle" });
  const chapters = await page.evaluate(() => {
    const ser = new XMLSerializer();
    const site = "https://returnonoccupancy.com";
    return [...document.querySelectorAll("article.chapter")].map((article) => {
      const el = article.cloneNode(true);
      el.querySelectorAll(".heading-anchor").forEach((a) => a.remove());
      let hasMath = false;
      el.querySelectorAll(".katex").forEach((k) => {
        const math = k.querySelector("math");
        if (math) {
          hasMath = true;
          if (k.parentElement?.classList.contains("katex-display")) math.setAttribute("display", "block");
          k.replaceWith(math);
        } else k.remove();
      });
      el.querySelectorAll(".katex-display").forEach((d) => d.replaceWith(...d.childNodes));
      el.querySelectorAll("a[href^='/']").forEach((a) => a.setAttribute("href", site + a.getAttribute("href")));
      el.querySelectorAll("[class]").forEach((n) => n.removeAttribute("class"));
      const label = el.querySelector("header p")?.textContent?.trim() ?? "";
      const title = el.querySelector("header h2")?.textContent?.trim() ?? "";
      el.querySelector("header")?.remove();
      const body = [...el.childNodes].map((n) => ser.serializeToString(n)).join("");
      return { id: article.id, label, title, hasMath, body };
    });
  });

  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const xhtml = (title, inner) => `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en" lang="en">
<head><title>${esc(title)}</title><link rel="stylesheet" type="text/css" href="../styles.css"/></head>
<body>${inner}</body></html>`;

  const zip = new JSZip();
  zip.file("mimetype", "application/epub+zip", { compression: "STORE" });
  zip.file(
    "META-INF/container.xml",
    `<?xml version="1.0" encoding="UTF-8"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>`,
  );
  zip.file(
    "OEBPS/styles.css",
    `body{font-family:serif;line-height:1.5;margin:0 5%}h1{font-size:1.8em;margin:1.5em 0 .3em}h2{font-size:1.3em;margin-top:1.6em}h3{font-size:1.1em}
.label{font-family:sans-serif;font-size:.75em;letter-spacing:.15em;text-transform:uppercase;color:#5e6b68;margin-top:2em}
table{border-collapse:collapse;width:100%;font-family:sans-serif;font-size:.8em;margin:1em 0}th,td{border-bottom:1px solid #ccc;padding:.3em .4em;text-align:left;vertical-align:top}
blockquote{border-left:3px solid #b08a50;margin:1em 0;padding-left:1em}math[display=block]{display:block;margin:1em 0;text-align:center}
.cover{margin:0;padding:0;text-align:center}.cover img{max-width:100%;max-height:100%}.copyright{font-size:.8em;color:#444}`,
  );
  zip.file("OEBPS/images/cover.png", coverPng);
  zip.file("OEBPS/text/cover.xhtml", xhtml("Cover", `<div class="cover"><img src="../images/cover.png" alt="Return on Occupancy by Amit Rathore"/></div>`));
  zip.file(
    "OEBPS/text/copyright.xhtml",
    xhtml(
      "Copyright",
      `<div class="copyright"><h1>Return on Occupancy</h1><p>Engineering Financial Outcomes in the Occupancy Economy</p><p>Amit Rathore</p>
<p>© 2026 Amit Rathore. All rights reserved.</p><p>Edition ${VERSION}, ${DATE}. A dated snapshot of the living book at <a href="https://returnonoccupancy.com">returnonoccupancy.com</a>.</p>
<p>Return on Occupancy is a financial management framework, not a GAAP or IFRS accounting standard. Nothing in this book is personalized financial, investment, accounting, tax or legal advice.</p></div>`,
    ),
  );
  chapters.forEach((c, i) => {
    const heading = `${c.label ? `<p class="label">${esc(c.label)}</p>` : ""}<h1>${esc(c.title)}</h1>`;
    zip.file(`OEBPS/text/c${String(i + 1).padStart(2, "0")}.xhtml`, xhtml(c.title, `<section epub:type="chapter">${heading}${c.body}</section>`));
  });
  const navItems = chapters
    .map((c, i) => `<li><a href="text/c${String(i + 1).padStart(2, "0")}.xhtml">${esc(c.label ? `${c.label}: ${c.title}` : c.title)}</a></li>`)
    .join("");
  zip.file(
    "OEBPS/nav.xhtml",
    `<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en" lang="en"><head><title>Contents</title></head><body><nav epub:type="toc" id="toc"><h1>Contents</h1><ol>${navItems}</ol></nav><nav epub:type="landmarks" hidden="hidden"><ol><li><a epub:type="cover" href="text/cover.xhtml">Cover</a></li><li><a epub:type="bodymatter" href="text/c01.xhtml">Start</a></li></ol></nav></body></html>`,
  );
  const items = chapters
    .map((c, i) => {
      const n = String(i + 1).padStart(2, "0");
      return `<item id="c${n}" href="text/c${n}.xhtml" media-type="application/xhtml+xml"${c.hasMath ? ' properties="mathml"' : ""}/>`;
    })
    .join("");
  const spine = chapters.map((_, i) => `<itemref idref="c${String(i + 1).padStart(2, "0")}"/>`).join("");
  zip.file(
    "OEBPS/content.opf",
    `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="en">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="bookid">https://returnonoccupancy.com/book#v${VERSION}</dc:identifier>
<dc:title>Return on Occupancy: Engineering Financial Outcomes in the Occupancy Economy</dc:title>
<dc:creator>Amit Rathore</dc:creator><dc:language>en</dc:language><dc:publisher>returnonoccupancy.com</dc:publisher>
<dc:date>${DATE}</dc:date><dc:rights>© 2026 Amit Rathore. All rights reserved.</dc:rights>
<meta property="dcterms:modified">${DATE}T00:00:00Z</meta><meta name="cover" content="cover-image"/>
</metadata>
<manifest>
<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
<item id="css" href="styles.css" media-type="text/css"/>
<item id="cover-image" href="images/cover.png" media-type="image/png" properties="cover-image"/>
<item id="cover" href="text/cover.xhtml" media-type="application/xhtml+xml"/>
<item id="copyright" href="text/copyright.xhtml" media-type="application/xhtml+xml"/>
${items}
</manifest>
<spine><itemref idref="cover" linear="no"/><itemref idref="copyright"/><itemref idref="nav"/>${spine}</spine>
</package>`,
  );
  const epubPath = `${OUT}/return-on-occupancy-v${VERSION}.epub`;
  writeFileSync(epubPath, await zip.generateAsync({ type: "nodebuffer", mimeType: "application/epub+zip", compression: "DEFLATE" }));
  console.log(`  ${epubPath}: ${chapters.length} sections`);
} finally {
  await browser.close();
  server.kill();
  rmSync("dist-edition", { recursive: true, force: true });
}
