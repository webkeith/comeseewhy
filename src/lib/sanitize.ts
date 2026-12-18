import { resolveHref } from "./links";

const ALLOWED = /^<(\/?)(a|strong|em|br|code|sup|sub)(\s+href="([^"]*)")?\s*\/?>$/i;
const SAFE_HREF = /^(https?:|mailto:|tel:|\/(?!\/)|#)/i;

const decodeEntities = (value: string) =>
  value
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16) || 32))
    .replace(/&#(\d+);?/g, (_, dec: string) => String.fromCodePoint(parseInt(dec, 10) || 32))
    .replace(/&(colon|tab|newline);/gi, (_, name: string) => ({ colon: ":", tab: " ", newline: " " })[name.toLowerCase()] ?? "");

export function safeHref(href: string | undefined): string {
  if (!href) return "#";
  const probe = decodeEntities(href).replace(/[\u0000-\u0020\u007f-\u009f]/g, "");
  if (!SAFE_HREF.test(probe)) return "#";
  const resolved = resolveHref(href);
  const check = decodeEntities(resolved).replace(/[\u0000-\u0020\u007f-\u009f]/g, "");
  return SAFE_HREF.test(check) ? resolved.replace(/"/g, "%22") : "#";
}

const isExternal = (href: string) => {
  if (!/^https?:\/\//i.test(href)) return false;
  try {
    const host = new URL(href).hostname.toLowerCase();
    return host !== "comeseewhy.com" && !host.endsWith(".comeseewhy.com");
  } catch {
    return true;
  }
};

export function sanitizeInline(html: string): string {
  return html
    .replace(/<[^>]*>/g, (tag) => {
      const m = tag.match(ALLOWED);
      if (!m) return "";
      const [, close, name, , href] = m;
      const lower = name.toLowerCase();
      if (lower === "a" && !close) {
        const safe = safeHref(href);
        return `<a href="${safe}"${isExternal(safe) ? ' rel="noopener noreferrer"' : ""}>`;
      }
      return `<${close}${lower}>`;
    })
    .replace(/<(?![^<>]*>)/g, "&lt;");
}
