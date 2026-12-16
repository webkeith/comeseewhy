import routes from "@/content/routes.json";

const LEGACY_BASE = (process.env.NEXT_PUBLIC_LEGACY_SITE_URL ?? "https://www.comeseewhy.com").replace(/\/$/, "");

const MIGRATED_ROUTES = new Set<string>(["/", ...(routes as string[])]);

export function isMigrated(path: string): boolean {
  return MIGRATED_ROUTES.has(path);
}

export function resolveHref(href: string): string {
  if (!href.startsWith("/") || !LEGACY_BASE) return href;
  const path = href.split(/[?#]/)[0] || "/";
  return MIGRATED_ROUTES.has(path) ? href : `${LEGACY_BASE}${href}`;
}
