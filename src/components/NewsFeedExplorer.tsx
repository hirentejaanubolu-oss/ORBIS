"use client";

import { useMemo, useState } from "react";
import {
  ExternalLink,
  RefreshCw,
  Search,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { formatRelativeDate } from "@/lib/format";
import type { NewsFeedStatus } from "@/types/orbis";

interface NewsFeedExplorerProps {
  initialStatus: NewsFeedStatus;
  geminiConfigured: boolean;
}

const REGIONS = [
  "All",
  "Global",
  "Europe",
  "Middle East",
  "Asia",
  "Africa",
  "Americas",
];

export function NewsFeedExplorer({
  initialStatus,
  geminiConfigured,
}: NewsFeedExplorerProps) {
  const [status, setStatus] = useState<NewsFeedStatus>(initialStatus);
  const [region, setRegion] = useState("All");
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [summaryText, setSummaryText] = useState<string | null>(null);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [summarizing, setSummarizing] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return status.headlines.filter((h) => {
      if (region !== "All" && h.region.toLowerCase() !== region.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      return (
        h.title.toLowerCase().includes(q) ||
        h.sourceName.toLowerCase().includes(q)
      );
    });
  }, [status.headlines, region, query]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/news?limit=40");
      const data = (await res.json()) as NewsFeedStatus;
      setStatus(data);
    } finally {
      setRefreshing(false);
    }
  };

  const handleBriefing = async () => {
    setSummarizing(true);
    setSummaryError(null);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `Synthesize a concise, factual 4-bullet briefing from the current ${region === "All" ? "global" : region} RSS headlines without inventing facts.`,
          includeHeadlines: true,
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        error?: string;
      };
      if (!res.ok) {
        setSummaryError(data.error ?? "Unable to generate AI briefing.");
      } else {
        setSummaryText(data.reply ?? null);
      }
    } catch {
      setSummaryError("Failed to contact /api/assistant.");
    } finally {
      setSummarizing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-md">
          <label htmlFor="news-search" className="sr-only">
            Filter RSS headlines
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8891a1]"
            aria-hidden="true"
          />
          <input
            id="news-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter headlines or source (e.g. UN News, trade, energy)"
            className="orbis-search-input"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {REGIONS.map((item) => {
            const active = region === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setRegion(item)}
                aria-pressed={active}
                className={`h-9 rounded-[4px] border px-3 text-sm font-medium transition-colors ${
                  active
                    ? "border-[#5ab9fc] bg-[#5ab9fc] text-[#0a0d14]"
                    : "border-[color:var(--line)] bg-[#131824] text-[#e9edf3] hover:border-[color:var(--line-strong)]"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-[color:var(--line)] py-3">
        <p className="font-mono text-xs text-[#8891a1]">
          {filtered.length} HEADLINES · {status.sourcesSucceeded}/
          {status.sourcesChecked} SOURCES ACTIVE · STORAGE:{" "}
          {status.storageMode.toUpperCase()}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="btn btn--secondary btn--sm"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            {refreshing ? "Syncing..." : "Sync feeds"}
          </button>

          <button
            type="button"
            onClick={handleBriefing}
            disabled={summarizing || status.headlines.length === 0}
            className="btn btn--primary btn--sm"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {summarizing
              ? "Summarizing..."
              : geminiConfigured
                ? "Synthesize AI briefing"
                : "Synthesize AI briefing (API key needed)"}
          </button>
        </div>
      </div>

      {summaryError && (
        <div className="card border-[#5ab9fc]/40">
          <p className="font-mono text-xs text-[#5ab9fc]">BRIEFING STATUS</p>
          <p className="text-sm text-[#e9edf3]">{summaryError}</p>
        </div>
      )}

      {summaryText && (
        <section
          aria-label="Gemini RSS briefing summary"
          className="card border-[#5ab9fc]/50 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-[#5ab9fc]">
              GEMINI RSS SYNTHESIS
            </span>
            <button
              type="button"
              onClick={() => setSummaryText(null)}
              className="font-mono text-xs text-[#8891a1] hover:text-[#e9edf3]"
            >
              Dismiss
            </button>
          </div>
          <div className="whitespace-pre-line text-sm leading-relaxed text-[#e9edf3]">
            {summaryText}
          </div>
        </section>
      )}

      {filtered.length === 0 ? (
        <div className="card">
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-[#5ab9fc]"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <h2>No headlines match this filter</h2>
              <p>
                {status.error ??
                  "Try clearing your filter or syncing public RSS feeds again. Orbis displays only verified external headlines, dates, and source links."}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="card span-4 justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#8891a1]">
                  <span className="text-[#5ab9fc]">{item.sourceName}</span>
                  <span>
                    {item.region} · {formatRelativeDate(item.publishedAt)}
                  </span>
                </div>
                <h2 className="text-base font-medium leading-snug text-[#e9edf3]">
                  {item.title}
                </h2>
              </div>
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#e9edf3] hover:text-[#5ab9fc]"
              >
                Read at {item.sourceName}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
