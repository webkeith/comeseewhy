import type { MetadataRoute } from "next";
import { allPages } from "@/lib/pages";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.comeseewhy.com";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${base}/` }, ...allPages().map((p) => ({ url: `${base}${p.path}` }))];
}
