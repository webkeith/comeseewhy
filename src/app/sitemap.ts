import type { MetadataRoute } from "next";
import { allowIndexing } from "@/lib/indexing";
import { allPages } from "@/lib/pages";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.comeseewhy.com";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!allowIndexing) return [];
  return [{ url: `${base}/` }, ...allPages().map((p) => ({ url: `${base}${p.path}` }))];
}
