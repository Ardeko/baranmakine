import type { MetadataRoute } from "next";
import { absolute, allPathPairs } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return allPathPairs().flatMap(([tr, en]) => {
    const languages = { "tr-TR": absolute(tr), en: absolute(en) };
    const priority = tr === "/" ? 1 : tr.split("/").filter(Boolean).length > 1 ? 0.7 : 0.8;
    return [
      { url: absolute(tr), lastModified: now, changeFrequency: "monthly" as const, priority, alternates: { languages } },
      { url: absolute(en), lastModified: now, changeFrequency: "monthly" as const, priority: priority * 0.9, alternates: { languages } },
    ];
  });
}
