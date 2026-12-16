import type { CrawledPage, LinkItem } from "./pages";

const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.comeseewhy.com").replace(/\/$/, "");
const abs = (path: string) => (path.startsWith("http") ? path : `${base}${path}`);

const organization = { "@type": "Organization", name: "Come See Why", url: base };

export function breadcrumbLd(page: CrawledPage, crumbs: LinkItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: abs(c.href) } : i === crumbs.length - 1 ? {} : { item: abs(page.path) }),
    })),
  };
}

export function articleLd(page: CrawledPage, image?: string | null) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: page.hero.title || page.title,
    description: page.description,
    mainEntityOfPage: abs(page.path),
    author: organization,
    publisher: organization,
    ...(image ? { image: [abs(image)] } : {}),
  };
}

export function faqLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export function hasLd(page: CrawledPage, type: string): boolean {
  const walk = (node: unknown): boolean => {
    if (Array.isArray(node)) return node.some(walk);
    if (!node || typeof node !== "object") return false;
    const record = node as Record<string, unknown>;
    return record["@type"] === type || walk(record["@graph"]);
  };
  return walk(page.jsonld);
}
