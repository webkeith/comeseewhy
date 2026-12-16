import { sanitizeInline } from "@/lib/sanitize";

type Tag = "span" | "p" | "div" | "li" | "td" | "th" | "dd";

export function Html({ html, as: As = "span", className }: { html: string; as?: Tag; className?: string }) {
  return <As className={className} dangerouslySetInnerHTML={{ __html: sanitizeInline(html) }} />;
}
