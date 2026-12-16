import clusters from "@/content/clusters.json";
import { familyLabel, type CrawledPage, type LinkItem } from "./pages";

export type Cluster = { hub: string; title: string; members: { path: string; title: string }[] };

export const clusterFor = (page: CrawledPage): Cluster | null =>
  (clusters as Cluster[]).find((c) => c.hub === page.cluster || c.hub === page.path) ?? null;

const lumenDocs = new Set(["/how-lumen-works", "/lumen-privacy"]);

export function crumbsFor(page: CrawledPage): LinkItem[] {
  const items: LinkItem[] = [{ label: "Home", href: "/" }];
  const parent = familyLabel[page.family];
  if (parent) items.push(parent);
  if (page.family === "learn") {
    const cluster = clusterFor(page);
    if (cluster && cluster.hub !== page.path) items.push({ label: cluster.title, href: cluster.hub });
  }
  if (lumenDocs.has(page.path)) items.push({ label: "Lumen", href: "/lumen" });
  items.push({ label: page.hero.breadcrumb?.at(-1)?.label || page.hero.eyebrow || page.hero.title || page.title, href: "" });
  return items;
}
