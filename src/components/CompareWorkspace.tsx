"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, ArrowLeftRight } from "lucide-react";
import {
  formatAreaKm2,
  formatCompactCurrency,
  formatNumber,
} from "@/lib/format";
import type { CountrySummary, WorldBankCountryMetrics } from "@/types/orbis";

interface CompareWorkspaceProps {
  countries: CountrySummary[];
  defaultA?: string;
  defaultB?: string;
}

interface CountryDetailPayload {
  country: CountrySummary;
  worldBank: WorldBankCountryMetrics;
}

export function CompareWorkspace({
  countries,
  defaultA = "USA",
  defaultB = "DEU",
}: CompareWorkspaceProps) {
  const [codeA, setCodeA] = useState(defaultA);
  const [codeB, setCodeB] = useState(defaultB);
  const [dataA, setDataA] = useState<CountryDetailPayload | null>(null);
  const [dataB, setDataB] = useState<CountryDetailPayload | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const [resA, resB] = await Promise.all([
          fetch(`/api/countries/${encodeURIComponent(codeA)}`),
          fetch(`/api/countries/${encodeURIComponent(codeB)}`),
        ]);
        const [jsonA, jsonB] = await Promise.all([
          resA.ok ? (resA.json() as Promise<CountryDetailPayload>) : null,
          resB.ok ? (resB.json() as Promise<CountryDetailPayload>) : null,
        ]);
        if (!cancelled) {
          setDataA(jsonA);
          setDataB(jsonB);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [codeA, codeB]);

  const rows: Array<{
    label: string;
    valA: string;
    valB: string;
    source: string;
  }> = [
    {
      label: "Region / Subregion",
      valA: dataA
        ? `${dataA.country.region}${dataA.country.subregion ? ` · ${dataA.country.subregion}` : ""}`
        : "—",
      valB: dataB
        ? `${dataB.country.region}${dataB.country.subregion ? ` · ${dataB.country.subregion}` : ""}`
        : "—",
      source: "REST Countries",
    },
    {
      label: "Capital",
      valA: dataA?.country.capital.join(", ") || "—",
      valB: dataB?.country.capital.join(", ") || "—",
      source: "REST Countries",
    },
    {
      label: "Population",
      valA: dataA ? formatNumber(dataA.country.population) : "—",
      valB: dataB ? formatNumber(dataB.country.population) : "—",
      source: "REST Countries",
    },
    {
      label: "Area",
      valA: dataA ? formatAreaKm2(dataA.country.area) : "—",
      valB: dataB ? formatAreaKm2(dataB.country.area) : "—",
      source: "REST Countries",
    },
    {
      label: "GDP (Current USD)",
      valA: dataA
        ? `${formatCompactCurrency(dataA.worldBank.gdpUsd?.value)} (${dataA.worldBank.gdpUsd?.year ?? "N/A"})`
        : "—",
      valB: dataB
        ? `${formatCompactCurrency(dataB.worldBank.gdpUsd?.value)} (${dataB.worldBank.gdpUsd?.year ?? "N/A"})`
        : "—",
      source: "World Bank",
    },
    {
      label: "GDP per capita",
      valA: dataA?.worldBank.gdpPerCapitaUsd?.value
        ? `$${formatNumber(Math.round(dataA.worldBank.gdpPerCapitaUsd.value))} (${dataA.worldBank.gdpPerCapitaUsd.year})`
        : "Unavailable",
      valB: dataB?.worldBank.gdpPerCapitaUsd?.value
        ? `$${formatNumber(Math.round(dataB.worldBank.gdpPerCapitaUsd.value))} (${dataB.worldBank.gdpPerCapitaUsd.year})`
        : "Unavailable",
      source: "World Bank",
    },
    {
      label: "Inflation (CPI %)",
      valA:
        dataA?.worldBank.inflationPct?.value !== null &&
        dataA?.worldBank.inflationPct?.value !== undefined
          ? `${dataA.worldBank.inflationPct.value.toFixed(1)}% (${dataA.worldBank.inflationPct.year})`
          : "Unavailable",
      valB:
        dataB?.worldBank.inflationPct?.value !== null &&
        dataB?.worldBank.inflationPct?.value !== undefined
          ? `${dataB.worldBank.inflationPct.value.toFixed(1)}% (${dataB.worldBank.inflationPct.year})`
          : "Unavailable",
      source: "World Bank",
    },
    {
      label: "Life Expectancy",
      valA: dataA?.worldBank.lifeExpectancyYears?.value
        ? `${dataA.worldBank.lifeExpectancyYears.value.toFixed(1)} yrs (${dataA.worldBank.lifeExpectancyYears.year})`
        : "Unavailable",
      valB: dataB?.worldBank.lifeExpectancyYears?.value
        ? `${dataB.worldBank.lifeExpectancyYears.value.toFixed(1)} yrs (${dataB.worldBank.lifeExpectancyYears.year})`
        : "Unavailable",
      source: "World Bank",
    },
    {
      label: "Languages",
      valA: dataA?.country.languages.join(", ") || "—",
      valB: dataB?.country.languages.join(", ") || "—",
      source: "REST Countries",
    },
    {
      label: "Borders",
      valA: dataA
        ? `${dataA.country.borders.length} neighbors`
        : "—",
      valB: dataB
        ? `${dataB.country.borders.length} neighbors`
        : "—",
      source: "REST Countries",
    },
  ];

  const options =
    countries.length > 0
      ? countries
      : [
          { cca3: "USA", name: "United States" },
          { cca3: "DEU", name: "Germany" },
          { cca3: "JPN", name: "Japan" },
          { cca3: "IND", name: "India" },
          { cca3: "BRA", name: "Brazil" },
          { cca3: "GBR", name: "United Kingdom" },
        ];

  return (
    <div className="space-y-6">
      <div className="card grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto_1fr] md:items-end">
        <div>
          <label
            htmlFor="compare-a"
            className="mb-2 block font-mono text-xs text-[#8891a1]"
          >
            STATE A
          </label>
          <select
            id="compare-a"
            value={codeA}
            onChange={(e) => setCodeA(e.target.value)}
            className="h-11 w-full rounded-[4px] border border-[color:var(--line-strong)] bg-[#0c1018] px-3 text-sm text-[#e9edf3]"
          >
            {options.map((c) => (
              <option key={c.cca3} value={c.cca3}>
                {c.name} ({c.cca3})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setCodeA(codeB);
            setCodeB(codeA);
          }}
          aria-label="Swap selected countries"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-[4px] border border-[color:var(--line)] bg-[#0c1018] px-4 text-sm text-[#e9edf3] hover:border-[#5ab9fc]"
        >
          <ArrowLeftRight className="h-4 w-4 text-[#5ab9fc]" aria-hidden="true" />
          Swap
        </button>

        <div>
          <label
            htmlFor="compare-b"
            className="mb-2 block font-mono text-xs text-[#8891a1]"
          >
            STATE B
          </label>
          <select
            id="compare-b"
            value={codeB}
            onChange={(e) => setCodeB(e.target.value)}
            className="h-11 w-full rounded-[4px] border border-[color:var(--line-strong)] bg-[#0c1018] px-3 text-sm text-[#e9edf3]"
          >
            {options.map((c) => (
              <option key={c.cca3} value={c.cca3}>
                {c.name} ({c.cca3})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card overflow-x-auto p-0">
        <div className="flex items-center justify-between border-b border-[color:var(--line)] px-5 py-3">
          <span className="font-mono text-xs text-[#8891a1]">
            SIDE-BY-SIDE METRICS
          </span>
          {loading && (
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#5ab9fc]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Loading World Bank &amp; REST Countries
            </span>
          )}
        </div>
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[color:var(--line)] bg-[#0f141e]">
              <th className="px-5 py-3 font-mono text-xs font-medium text-[#8891a1]">
                INDICATOR
              </th>
              <th className="px-5 py-3 font-medium text-[#e9edf3]">
                <Link
                  href={`/countries/${codeA}`}
                  className="hover:text-[#5ab9fc]"
                >
                  {dataA?.country.name ?? codeA} ({codeA})
                </Link>
              </th>
              <th className="px-5 py-3 font-medium text-[#e9edf3]">
                <Link
                  href={`/countries/${codeB}`}
                  className="hover:text-[#5ab9fc]"
                >
                  {dataB?.country.name ?? codeB} ({codeB})
                </Link>
              </th>
              <th className="px-5 py-3 font-mono text-xs font-medium text-[#8891a1]">
                SOURCE
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.label}
                className="border-b border-[color:var(--line)] last:border-b-0"
              >
                <td className="px-5 py-3.5 font-medium text-[#8891a1]">
                  {row.label}
                </td>
                <td className="px-5 py-3.5 text-[#e9edf3]">{row.valA}</td>
                <td className="px-5 py-3.5 text-[#e9edf3]">{row.valB}</td>
                <td className="px-5 py-3.5 font-mono text-xs text-[#8891a1]">
                  {row.source}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
