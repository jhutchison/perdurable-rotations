#!/usr/bin/env node
/**
 * Generates one QR code per pay spot in src/data/pay-spots.json.
 *
 *   NEXT_PUBLIC_APP_URL=https://yoursite.com npm run qr
 *   npm run qr -- https://yoursite.com
 *
 * Output (qr-codes/): <slug>.png, <slug>.svg, and print-sheet.html with a
 * labeled sign for every spot. Each QR encodes https://yoursite.com/pay/<slug>.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import QRCode from "qrcode";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = (process.argv[2] ?? process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "");

if (!/^https?:\/\//.test(base)) {
  console.error(
    "Pass your site URL: npm run qr -- https://yoursite.com (or set NEXT_PUBLIC_APP_URL)",
  );
  process.exit(1);
}

const spots = JSON.parse(
  await readFile(path.join(root, "src/data/pay-spots.json"), "utf8"),
);
const outDir = path.join(root, "qr-codes");
await mkdir(outDir, { recursive: true });

const esc = (s) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const signs = [];
for (const spot of spots) {
  const url = `${base}/pay/${spot.slug}`;
  const opts = { errorCorrectionLevel: "Q", margin: 4 };
  await QRCode.toFile(path.join(outDir, `${spot.slug}.png`), url, { ...opts, width: 1000 });
  const svg = await QRCode.toString(url, { ...opts, type: "svg" });
  await writeFile(path.join(outDir, `${spot.slug}.svg`), svg);
  signs.push(`
    <section class="sign">
      <h2>${esc(spot.name)}</h2>
      <img src="${spot.slug}.png" alt="QR code to pay at ${esc(spot.name)}" />
      <p class="big">Scan to pay</p>
      <p class="small">Card or Venmo · ${esc(url)}</p>
    </section>`);
  console.log(`${spot.slug.padEnd(32)} ${url}`);
}

await writeFile(
  path.join(outDir, "print-sheet.html"),
  `<!doctype html><html lang="en"><meta charset="utf-8"><title>Perdurable Rotations QR signs</title>
<style>
  body{font-family:system-ui,sans-serif;margin:0}
  .sign{page-break-after:always;text-align:center;padding:48px}
  .sign h2{font-size:28px;margin:0 0 16px}
  .sign img{width:420px;height:420px}
  .big{font-size:36px;font-weight:700;margin:12px 0 4px}
  .small{font-size:14px;color:#444;margin:0}
</style>${signs.join("")}</html>`,
);
console.log(`\nWrote ${spots.length} codes + print-sheet.html to ${outDir}`);
