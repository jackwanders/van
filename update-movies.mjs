#!/usr/bin/env node
// Scan a mounted USB drive and update its movie list in movies.json.
//
// Usage:
//   node scripts/update-movies.mjs --drive a --path /Volumes/MOVIES_A
//   node scripts/update-movies.mjs --drive b --path /Volumes/MOVIES_B --recursive
//
// Then commit + push:
//   git add movies.json && git commit -m "Update Drive A" && git push
//
// No dependencies — plain Node (v18+).

import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, extname, basename, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const VIDEO_EXT = new Set([".mp4", ".m4v", ".mkv", ".mov", ".avi", ".webm", ".mpg", ".mpeg"]);
const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const JSON_PATH = join(ROOT, "movies.json");

function arg(name, fallback = null) {
  const i = process.argv.indexOf("--" + name);
  if (i === -1) return fallback;
  const next = process.argv[i + 1];
  return next && !next.startsWith("--") ? next : true;
}

// Turn "The.Lego_Movie (2014) [1080p].mp4" -> "The Lego Movie"
function titleize(file) {
  let name = basename(file, extname(file));
  name = name.replace(/[._]+/g, " ");                 // dots/underscores -> spaces
  name = name.replace(/\s*[\[(].*?[\])]\s*/g, " ");    // strip (2014), [1080p], etc.
  name = name.replace(/\b(1080p|720p|2160p|4k|x264|x265|hevc|bluray|web-?dl|hdrip)\b/gi, "");
  name = name.replace(/\s+/g, " ").trim();
  // Capitalize words that are entirely lowercase; leave styled words (Spider-Man, iOS) alone.
  name = name.replace(/\b[a-z][a-z']*\b/g, w => w[0].toUpperCase() + w.slice(1));
  return name;
}

async function* walk(dir, recursive) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue; // skip hidden / system files
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (recursive) yield* walk(full, recursive);
    } else if (VIDEO_EXT.has(extname(entry.name).toLowerCase())) {
      yield full;
    }
  }
}

async function main() {
  const drive = String(arg("drive", "")).toLowerCase();
  const path = arg("path");
  const recursive = !!arg("recursive", false);

  if (!drive || !path || path === true) {
    console.error("Usage: node scripts/update-movies.mjs --drive <a|b> --path <mount> [--recursive]");
    process.exit(1);
  }

  const titles = new Set();
  for await (const file of walk(path, recursive)) {
    const t = titleize(file);
    if (t) titles.add(t);
  }
  const movies = [...titles].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));

  const data = JSON.parse(await readFile(JSON_PATH, "utf8"));
  if (!data.drives[drive]) {
    console.error(`Drive "${drive}" not found in movies.json. Add it first (label/hint).`);
    process.exit(1);
  }
  data.drives[drive].movies = movies;
  data.updated = new Date().toISOString().slice(0, 10);

  await writeFile(JSON_PATH, JSON.stringify(data, null, 2) + "\n");
  console.log(`Drive ${drive.toUpperCase()}: ${movies.length} movies written to movies.json`);
  movies.forEach(m => console.log("  • " + m));
}

main().catch(err => { console.error(err); process.exit(1); });
