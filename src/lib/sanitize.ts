import { resolveHref } from "./links";

const ALLOWED = /^<(\/?)(a|strong|em|br|code|sup|sub)(\s+href="([^"]*)")?\s*\/?>$/i;

export function sanitizeInline(html: string): string {
  return html.replace(/<[^>]*>/g, (tag) => {
    const m = tag.match(ALLOWED);
    if (!m) return "";
    const [, close, name, , href] = m;
    const lower = name.toLowerCase();
    if (lower === "a" && !close) {
      const safe = href && !/^\s*(javascript|data|vbscript):/i.test(href) ? resolveHref(href) : "#";
      const external = /^https?:\/\//.test(safe) && !safe.includes("comeseewhy.com");
      return `<a href="${safe}"${external ? ' rel="noopener noreferrer"' : ""}>`;
    }
    return `<${close}${lower}>`;
  });
}
