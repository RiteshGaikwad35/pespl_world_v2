#!/usr/bin/env node
/**
 * Downloads the images and PDFs that used to be hosted by Lovable into /public.
 *
 * The old project only kept small pointer files (*.asset.json), so the real files must be pulled
 * once from the still-running Lovable site (preview or published URL):
 *
 *   npm run assets:fetch -- https://YOUR-APP.lovable.app
 *
 * Existing files are skipped, so it is safe to re-run. Run it BEFORE you disconnect/delete the
 * Lovable project. Files for pesplworld.com web images can also be saved manually from that site.
 */
import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const base = (process.argv[2] ?? process.env.LOVABLE_SITE_URL ?? "").replace(/\/+$/, "");
if (!/^https?:\/\//.test(base)) {
  console.error("Usage: npm run assets:fetch -- https://YOUR-APP.lovable.app");
  process.exit(1);
}

const manifest = JSON.parse(
  await readFile(path.join(root, "scripts/assets-manifest.json"), "utf8"),
);
const exists = (p) =>
  access(p).then(
    () => true,
    () => false,
  );
let ok = 0,
  skipped = 0;
const failed = [];

for (const a of manifest) {
  const dir = a.file.toLowerCase().endsWith(".pdf") ? "docs" : a.web ? "images/web" : "images";
  const dest = path.join(root, "public", dir, a.file);
  if (await exists(dest)) {
    skipped++;
    continue;
  }
  try {
    const res = await fetch(base + a.lovablePath);
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || type.includes("text/html")) throw new Error(`HTTP ${res.status} ${type}`);
    await mkdir(path.dirname(dest), { recursive: true });
    await writeFile(dest, Buffer.from(await res.arrayBuffer()));
    ok++;
    console.log("✓", path.relative(root, dest));
  } catch (e) {
    failed.push(a.file);
    console.warn("✗", a.file, "-", e.message);
  }
}

console.log(`\nDownloaded ${ok}, already present ${skipped}, failed ${failed.length}.`);
if (failed.length) {
  console.log("Missing files:\n  " + failed.join("\n  "));
  process.exitCode = 1;
}
