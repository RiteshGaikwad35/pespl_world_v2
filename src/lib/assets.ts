import { ASSET_BY_ID } from "./asset-map";
import { IMAGE_HASHES } from "./image-hashes";

/** Static image shipped in /public/images. */
export const image = (file: string) => `/images/${file}`;
/** Static image shipped in /public/images/web (copied from pesplworld.com). */
export const webImage = (file: string) => `/images/web/${file}`;
/** Static document shipped in /public/docs. */
export const doc = (file: string) => `/docs/${file}`;

const LEGACY = /^\/__l5e\/assets-v1\/([0-9a-f-]{36})\/([^/?#]+)/i;

/**
 * Database rows created in the old Lovable setup store image/PDF URLs such as
 * `/__l5e/assets-v1/<uuid>/<file>`. Those only worked on Lovable hosting, so map
 * them to the equivalent file in /public. Any other URL is returned unchanged.
 */
export function resolveAsset(url: string): string {
  const m = LEGACY.exec(url);
  if (!m) return url;
  const [, id, file] = m;
  return (
    ASSET_BY_ID[id!] ?? (file!.toLowerCase().endsWith(".pdf") ? `/docs/${file}` : `/images/${file}`)
  );
}

/** Recursively repair legacy asset URLs in any JSON-like value. */
export function fixAssets<T>(value: T): T {
  if (typeof value === "string") return resolveAsset(value) as unknown as T;
  if (Array.isArray(value)) return value.map(fixAssets) as unknown as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) out[k] = fixAssets(v);
    return out as T;
  }
  return value;
}

export function imageKey(url: string): string {
  const path = url.split(/[?#]/)[0] ?? url;
  return IMAGE_HASHES[path] ?? path;
}

export function dedupeImages<T>(items: T[], getUrl: (item: T) => string): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = imageKey(getUrl(item));
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
