#!/usr/bin/env node
// Generate the two QR codes as SVG, ready to import into Fusion 360 or Bambu Studio.
//
// One-time setup:   npm install qrcode
// Run:              node scripts/make-qr.mjs https://YOURNAME.github.io/m/
//
// Produces qr-a.svg and qr-b.svg (pointing at ?d=a and ?d=b).
// Keep the base URL SHORT — fewer characters means a lower QR "version",
// which means bigger modules that print cleaner and scan from farther away.

import QRCode from "qrcode";
import { writeFile } from "node:fs/promises";

const base = process.argv[2];
if (!base) {
  console.error("Usage: node scripts/make-qr.mjs <base-url>");
  console.error("  e.g. node scripts/make-qr.mjs https://yourname.github.io/m/");
  process.exit(1);
}

// 'M' = ~15% error correction: a good balance of robustness vs. module count
// for a physical tag. Drop to 'L' if you need to shrink the tag further.
const opts = { errorCorrectionLevel: "M", margin: 2, type: "svg", color: { dark: "#000", light: "#fff" } };

for (const d of ["a", "b"]) {
  const url = new URL(base);
  url.searchParams.set("d", d);
  const svg = await QRCode.toString(url.toString(), opts);
  await writeFile(`qr-${d}.svg`, svg);
  console.log(`qr-${d}.svg  ->  ${url}`);
}
