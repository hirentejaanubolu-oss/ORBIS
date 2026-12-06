"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowUpRight, Loader2 } from "lucide-react";
import type { CountrySummary } from "@/types/orbis";

interface CountrySearchBarProps {
  initialCountries?: CountrySummary[];
  placeholder?: string;
}

export function CountrySearchBar({
  initialCountries = [],
  placeholder = "Search country, capital, or ISO code (e.g. Japan, DEU, Nairobi)",
}: CountrySearchBarProps) {
  const router = useRouter();
  const inputId = useId();
  const listId = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CountrySummary[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setError(null);
      setActiveIndex(-1);
      return;
    }

    // Immediate local filter when initialCountries are available, refined via /api/countries
    if (initialCountries.length > 0) {
      const q = trimmed.toLowerCase();
      const localMatches = initialCountries
        .filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.cca3.toLowerCase() === q ||
            c.cca2.toLowerCase() === q ||
            c.capital.some((cap) => cap.toLowerCase().includes(q))
        )
        .slice(0, 8);
      setResults(localMatches);
      setIsOpen(true);
      setActiveIndex(localMatches.length > 0 ? 0 : -1);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/countries?q=${encodeURIComponent(trimmed)}&limit=8`,
          { signal: controller.signal }
        );
        const data = (await res.json()) as {
          countries?: CountrySummary[];
          error?: string | null;
        };
        if (!res.ok && (!data.countries || data.countries.length === 0)) {
          setError(data.error ?? "Unable to query /api/countries.");
          setResults([]);
        } else {
          const list = data.countries ?? [];
          setResults(list);
          setActiveIndex(list.length > 0 ? 0 : -1);
        }
        setIsOpen(true);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Search request failed.");
          setResults([]);
        }
      } finally {
        setIsLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, initialCountries]);

  const navigateToCountry = (code: string) => {
    setIsOpen(false);
    router.push(`/countries/${code.toUpperCase()}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || results.length === 0) {
      if (e.key === "Escape") setIsOpen(false);
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      navigateToCountry(results[activeIndex].cca3);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="orbis-search-wrap">
      <label
        htmlFor={inputId}
        className="block t-label muted"
        style={{ marginBottom: "8px" }}
      >
        Lookup sovereign dossier
      </label>
      <div className="relative flex items-center">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 h-4 w-4 text-[#8891a1]"
        />
        <input
          id={inputId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (query.trim()) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listId}
          aria-autocomplete="list"
          className="orbis-search-input"
        />
        {isLoading && (
          <Loader2
            aria-hidden="true"
            className="absolute right-3 h-4 w-4 animate-spin text-[#5ab9fc]"
          />
        )}
      </div>

      {isOpen && query.trim() && (
        <div
          id={listId}
          role="listbox"
          className="orbis-search-dropdown"
        >
          {error ? (
            <div className="p-3 text-sm text-[#e9edf3]">
              <p className="text-[#8891a1]">{error}</p>
            </div>
          ) : results.length === 0 && !isLoading ? (
            <div className="p-3 text-sm text-[#8891a1]">
              No matching territory found for &ldquo;{query.trim()}&rdquo;.
            </div>
          ) : (
            results.map((country, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={country.cca3}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => navigateToCountry(country.cca3)}
                  className={`flex w-full items-center justify-between gap-3 border-b border-[color:var(--line)] px-3 py-2.5 text-left transition-colors last:border-b-0 ${
                    active ? "bg-[#1a2234]" : "hover:bg-[#171d2c]"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    {country.flagPng ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={country.flagPng}
                        alt=""
                        width={24}
                        height={16}
                        className="h-4 w-6 shrink-0 rounded-[2px] border border-[color:var(--line)] object-cover"
                      />
                    ) : (
                      <span className="inline-block h-4 w-6 shrink-0 rounded-[2px] bg-[#1d2536]" />
                    )}
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-[#e9edf3]">
                        {country.name}
                      </span>
                      <span className="block truncate text-xs text-[#8891a1]">
                        {country.capital[0] ? `${country.capital[0]} · ` : ""}
                        {country.region}
                      </span>
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5 font-mono text-xs text-[#5ab9fc]">
                    {country.cca3}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
