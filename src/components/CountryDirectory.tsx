"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ArrowUpRight } from "lucide-react";
import { formatAreaKm2, formatNumber } from "@/lib/format";
import type { CountrySummary } from "@/types/orbis";

interface CountryDirectoryProps {
  countries: CountrySummary[];
  initialError?: string;
}

const REGIONS = ["All", "Africa", "Americas", "Asia", "Europe", "Oceania", "Antarctic"];

export function CountryDirectory({
  countries,
  initialError,
}: CountryDirectoryProps) {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return countries.filter((c) => {
      if (region !== "All" && c.region.toLowerCase() !== region.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.officialName.toLowerCase().includes(q) ||
        c.cca3.toLowerCase() === q ||
        c.cca2.toLowerCase() === q ||
        c.capital.some((cap) => cap.toLowerCase().includes(q))
      );
    });
  }, [countries, query, region]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full max-w-md">
          <label htmlFor="directory-search" className="sr-only">
            Filter countries
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8891a1]"
            aria-hidden="true"
          />
          <input
            id="directory-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name, capital, or ISO code..."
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

      <p className="font-mono text-xs text-[#8891a1]">
        SHOWING {filtered.length} OF {countries.length} TERRITORIES · SOURCE:
        REST COUNTRIES V3.1
      </p>

      {initialError && countries.length === 0 ? (
        <div className="card">
          <h3>Unable to load REST Countries directory</h3>
          <p>{initialError}</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <h3>No matching territories</h3>
          <p>Adjust your search query or region filter to view profiles.</p>
        </div>
      ) : (
        <div className="grid">
          {filtered.map((country) => (
            <Link
              key={country.cca3}
              href={`/countries/${country.cca3}`}
              className="card span-4 justify-between gap-4 transition-colors hover:border-[#5ab9fc]"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {country.flagPng && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={country.flagPng}
                        alt={`Flag of ${country.name}`}
                        width={32}
                        height={22}
                        className="h-[22px] w-8 rounded-[2px] border border-[color:var(--line)] object-cover"
                        loading="lazy"
                      />
                    )}
                    <div>
                      <h2 className="text-lg font-medium leading-tight text-[#e9edf3]">
                        {country.name}
                      </h2>
                      <p className="font-mono text-xs text-[#8891a1]">
                        {country.cca3} · {country.region}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-[#5ab9fc]"
                    aria-hidden="true"
                  />
                </div>

                <dl className="grid grid-cols-2 gap-2 border-t border-[color:var(--line)] pt-3 text-xs">
                  <div>
                    <dt className="text-[#8891a1]">Capital</dt>
                    <dd className="truncate font-medium text-[#e9edf3]">
                      {country.capital[0] ?? "N/A"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#8891a1]">Population</dt>
                    <dd className="font-mono text-[#e9edf3]">
                      {formatNumber(country.population)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#8891a1]">Area</dt>
                    <dd className="font-mono text-[#e9edf3]">
                      {formatAreaKm2(country.area)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#8891a1]">Subregion</dt>
                    <dd className="truncate text-[#e9edf3]">
                      {country.subregion || country.region}
                    </dd>
                  </div>
                </dl>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
