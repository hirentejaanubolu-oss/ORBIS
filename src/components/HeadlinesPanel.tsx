"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, RefreshCw, AlertCircle } from "lucide-react";
import { formatRelativeDate } from "@/lib/format";
import type { NewsFeedStatus } from "@/types/orbis";

interface HeadlinesPanelProps {
  initialStatus: NewsFeedStatus;
}

export function HeadlinesPanel({ initialStatus }: HeadlinesPanelProps) {
  const [status, setStatus] = useState<NewsFeedStatus>(initialStatus);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/news?limit=6");
      const data = (await res.json()) as NewsFeedStatus;
      setStatus(data);
    } catch {
      // Preserve current status
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-[#8891a1]">
          LIVE INDEX · {status.sourcesSucceeded}/{status.sourcesChecked} RSS
          FEEDS · {status.storageMode.toUpperCase()}
        </p>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#e9edf3] hover:text-[#5ab9fc] disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            {refreshing ? "Syncing feeds" : "Refresh RSS"}
          </button>
          <Link className="link text-sm" href="/news">
            View all headlines
          </Link>
        </div>
      </div>

      {status.headlines.length === 0 ? (
        <div className="card">
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-[#5ab9fc]"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <h3>Live RSS feeds currently unreachable</h3>
              <p>
                {status.error ??
                  "Orbis never fabricates news headlines. Connect to public RSS endpoints or configure Supabase caching to display live world briefings."}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid">
          {status.headlines.slice(0, 6).map((item) => (
            <article key={item.id} className="card span-4 justify-between gap-3">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#8891a1]">
                  <span className="text-[#5ab9fc]">{item.sourceName}</span>
                  <span>
                    {item.region} · {formatRelativeDate(item.publishedAt)}
                  </span>
                </div>
                <h3 className="text-base font-medium leading-snug text-[#e9edf3]">
                  {item.title}
                </h3>
              </div>
              <div className="pt-2">
                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#e9edf3] hover:text-[#5ab9fc]"
                >
                  Open source
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
