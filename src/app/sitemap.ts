import type { MetadataRoute } from "next";
import { projects, site } from "@/content/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const projectPages: MetadataRoute.Sitemap = projects.map((p) => ({
    url: `${site.url}/${p.id}`,
    lastModified: now,
    changeFrequency: "yearly",
    priority: 0.7,
  }));
  // /option1 and /option2 are the same content as "/", so only "/" is listed.
  return [{ url: site.url, lastModified: now, changeFrequency: "monthly", priority: 1 }, ...projectPages];
}
