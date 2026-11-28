import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const imagesDir = join(root, "public", "images");
const output = join(root, "src", "lib", "image-hashes.ts");
const extensions = /\.(jpe?g|png|webp|gif|avif|svg)$/i;

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const hashes = {};
for (const file of walk(imagesDir).sort()) {
  if (!extensions.test(file)) continue;
  const key = "/" + relative(join(root, "public"), file).split("\\").join("/");
  hashes[key] = createHash("md5").update(readFileSync(file)).digest("hex");
}

const body = Object.entries(hashes)
  .map(([key, hash]) => `  ${JSON.stringify(key)}: ${JSON.stringify(hash)},`)
  .join("\n");

writeFileSync(
  output,
  `export const IMAGE_HASHES: Record<string, string> = {\n${body}\n};\n`,
);
console.log(`image-hashes: ${Object.keys(hashes).length} images hashed`);
