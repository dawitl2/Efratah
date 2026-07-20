import type { MetadataRoute } from "next";
import { journeyChapters } from "@/data/site-content";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://efratah.et";
  const routes = ["", "/story", "/journey", "/collaborate", "/contact"];
  return [...routes.map((route) => ({ url: `${base}${route}`, changeFrequency: "monthly" as const, priority: route === "" ? 1 : 0.8 })), ...journeyChapters.map((chapter) => ({ url: `${base}/journey/${chapter.slug}`, changeFrequency: "monthly" as const, priority: 0.7 }))];
}
