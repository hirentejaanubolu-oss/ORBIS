import "server-only";
import { createHash } from "node:crypto";
import { XMLParser } from "fast-xml-parser";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { NewsFeedStatus, NewsHeadline } from "@/types/orbis";

interface FeedConfig {
  sourceName: string;
  url: string;
  defaultRegion: string;
}

const PUBLIC_FEEDS: FeedConfig[] = [
  {
    sourceName: "UN News",
    url: "https://news.un.org/feed/subscribe/en/news/all/rss.xml",
    defaultRegion: "Global",
  },
  {
    sourceName: "BBC World",
    url: "https://feeds.bbci.co.uk/news/world/rss.xml",
    defaultRegion: "Global",
  },
  {
    sourceName: "Al Jazeera",
    url: "https://www.aljazeera.com/xml/rss/all.xml",
    defaultRegion: "Global",
  },
  {
    sourceName: "France 24",
    url: "https://www.france24.com/en/rss",
    defaultRegion: "Global",
  },
];

const REGION_KEYWORDS: Array<{ region: string; pattern: RegExp }> = [
  {
    region: "Europe",
    pattern:
      /\b(europe|eu|ukraine|russia|france|germany|uk|britain|poland|nato|brussels|italy|spain|nordic|baltic)\b/i,
  },
  {
    region: "Middle East",
    pattern:
      /\b(middle east|israel|gaza|palestine|iran|iraq|syria|lebanon|saudi|yemen|red sea|jordan|qatar|uae)\b/i,
  },
  {
    region: "Asia",
    pattern:
      /\b(asia|china|india|japan|korea|taiwan|pakistan|asean|myanmar|indonesia|vietnam|philippines|pacific)\b/i,
  },
  {
    region: "Africa",
    pattern:
      /\b(africa|sudan|sahel|ethiopia|nigeria|kenya|congo|somalia|south africa|egypt|morocco|au)\b/i,
  },
  {
    region: "Americas",
    pattern:
      /\b(us|u\.s\.|united states|washington|canada|mexico|brazil|venezuela|argentina|colombia|haiti|latam)\b/i,
  },
];

function inferRegion(title: string, fallback: string): string {
  for (const rule of REGION_KEYWORDS) {
    if (rule.pattern.test(title)) {
      return rule.region;
    }
  }
  return fallback;
}

function cleanText(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

function toIsoDate(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  const parsed = Date.parse(raw);
  return Number.isNaN(parsed) ? null : new Date(parsed).toISOString();
}

function hashGuid(sourceUrl: string, title: string): string {
  return createHash("sha256")
    .update(`${sourceUrl}::${title}`)
    .digest("hex")
    .slice(0, 24);
}

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  trimValues: true,
});

interface RawRssItem {
  title?: unknown;
  link?: unknown;
  pubDate?: unknown;
  published?: unknown;
  updated?: unknown;
  "dc:date"?: unknown;
}

async function fetchSingleFeed(feed: FeedConfig): Promise<NewsHeadline[]> {
  try {
    const res = await fetch(feed.url, {
      next: { revalidate: 900 },
      headers: {
        "User-Agent": "OrbisGeopoliticalPlatform/0.1 (+rss-headline-index)",
        Accept: "application/rss+xml, application/xml, text/xml;q=0.9",
      },
      signal: AbortSignal.timeout(6500),
    });

    if (!res.ok) return [];
    const xml = await res.text();
    const parsed = xmlParser.parse(xml) as {
      rss?: { channel?: { item?: RawRssItem | RawRssItem[] } };
      feed?: { entry?: RawRssItem | RawRssItem[] };
    };

    const rawItems =
      parsed?.rss?.channel?.item ?? parsed?.feed?.entry ?? [];
    const items = Array.isArray(rawItems) ? rawItems : [rawItems];

    const headlines: NewsHeadline[] = [];
    for (const item of items.slice(0, 12)) {
      const title = cleanText(
        typeof item.title === "object" && item.title !== null && "#text" in item.title
          ? (item.title as { "#text": unknown })["#text"]
          : item.title
      );

      let sourceUrl = "";
      if (typeof item.link === "string") {
        sourceUrl = item.link.trim();
      } else if (
        typeof item.link === "object" &&
        item.link !== null &&
        "@_href" in item.link
      ) {
        sourceUrl = String((item.link as { "@_href": unknown })["@_href"]).trim();
      }

      if (!title || !sourceUrl || !sourceUrl.startsWith("http")) continue;

      const publishedAt = toIsoDate(
        item.pubDate ?? item.published ?? item.updated ?? item["dc:date"]
      );

      // Copyright integrity: store/display ONLY headline, publication date, source name, and source link.
      headlines.push({
        id: hashGuid(sourceUrl, title),
        title,
        sourceName: feed.sourceName,
        sourceUrl,
        publishedAt,
        region: inferRegion(title, feed.defaultRegion),
        aiSummary: null,
      });
    }

    return headlines;
  } catch {
    return [];
  }
}

export async function fetchGlobalHeadlines(options?: {
  limit?: number;
  region?: string;
  query?: string;
}): Promise<NewsFeedStatus> {
  const limit = options?.limit ?? 24;
  const results = await Promise.all(PUBLIC_FEEDS.map(fetchSingleFeed));
  const sourcesSucceeded = results.filter((list) => list.length > 0).length;

  let combined = results.flat();

  // Deduplicate by title/id and sort newest first
  const seen = new Set<string>();
  combined = combined
    .filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    })
    .sort((a, b) => {
      const ta = a.publishedAt ? Date.parse(a.publishedAt) : 0;
      const tb = b.publishedAt ? Date.parse(b.publishedAt) : 0;
      return tb - ta;
    });

  // Optionally upsert headlines into Supabase cache when configured (never storing full copyrighted article bodies)
  let storageMode: "supabase" | "live-rss" = "live-rss";
  const supabase = getSupabaseServerClient();
  if (supabase && combined.length > 0) {
    try {
      const rows = combined.slice(0, 40).map((item) => ({
        guid_hash: item.id,
        title: item.title,
        source_name: item.sourceName,
        source_url: item.sourceUrl,
        region: item.region,
        published_at: item.publishedAt,
      }));
      await supabase
        .from("rss_headlines")
        .upsert(rows, { onConflict: "guid_hash" });
      storageMode = "supabase";
    } catch {
      storageMode = "live-rss";
    }
  } else if (supabase && combined.length === 0) {
    // Attempt read from Supabase cache if live RSS feeds are temporarily unreachable
    try {
      const { data } = await supabase
        .from("rss_headlines")
        .select("guid_hash, title, source_name, source_url, region, published_at, ai_summary")
        .order("published_at", { ascending: false })
        .limit(limit);

      if (data && data.length > 0) {
        combined = data.map((row) => ({
          id: row.guid_hash,
          title: row.title,
          sourceName: row.source_name,
          sourceUrl: row.source_url,
          region: row.region ?? "Global",
          publishedAt: row.published_at,
          aiSummary: row.ai_summary ?? null,
        }));
        storageMode = "supabase";
      }
    } catch {
      // Ignore cache read error
    }
  }

  let filtered = combined;
  if (options?.region && options.region !== "All") {
    const target = options.region.toLowerCase();
    filtered = filtered.filter((h) => h.region.toLowerCase() === target);
  }
  if (options?.query && options.query.trim()) {
    const q = options.query.trim().toLowerCase();
    filtered = filtered.filter(
      (h) =>
        h.title.toLowerCase().includes(q) ||
        h.sourceName.toLowerCase().includes(q)
    );
  }

  return {
    headlines: filtered.slice(0, limit),
    sourcesChecked: PUBLIC_FEEDS.length,
    sourcesSucceeded,
    fetchedAt: new Date().toISOString(),
    storageMode,
    error:
      sourcesSucceeded === 0 && combined.length === 0
        ? "Public RSS feeds could not be reached right now. Check network connectivity or Supabase cache configuration."
        : undefined,
  };
}
