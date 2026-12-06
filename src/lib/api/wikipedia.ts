import "server-only";
import type { WikipediaSummary } from "@/types/orbis";

interface WikipediaRestResponse {
  title?: string;
  extract?: string;
  description?: string;
  content_urls?: {
    desktop?: {
      page?: string;
    };
  };
  thumbnail?: {
    source?: string;
  };
}

export async function fetchWikipediaSummary(
  countryName: string
): Promise<WikipediaSummary | null> {
  if (!countryName.trim()) return null;

  try {
    const slug = encodeURIComponent(countryName.trim().replace(/\s+/g, "_"));
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`,
      {
        next: { revalidate: 86400 },
        headers: {
          Accept: "application/json",
          "User-Agent": "OrbisGeopoliticalPlatform/0.1 (open-data-client)",
        },
        signal: AbortSignal.timeout(7000),
      }
    );

    if (!res.ok) return null;
    const data = (await res.json()) as WikipediaRestResponse;
    if (!data.extract) return null;

    return {
      title: data.title ?? countryName,
      extract: data.extract,
      description: data.description,
      pageUrl:
        data.content_urls?.desktop?.page ??
        `https://en.wikipedia.org/wiki/${slug}`,
      thumbnailUrl: data.thumbnail?.source,
    };
  } catch {
    return null;
  }
}
