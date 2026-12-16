import type { MetadataRoute } from "next";
import { allowIndexing } from "@/lib/indexing";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.comeseewhy.com";

export default function robots(): MetadataRoute.Robots {
  if (!allowIndexing) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return { rules: [{ userAgent: "*", allow: "/" }], sitemap: `${base}/sitemap.xml` };
}
