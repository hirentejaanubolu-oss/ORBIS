"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { geoNaturalEarth1, geoPath, geoGraticule10 } from "d3-geo";
import { feature } from "topojson-client";
import worldAtlas from "world-atlas/countries-110m.json";
import { Plus, Minus, RotateCcw, ArrowUpRight } from "lucide-react";
import { ISO_NUMERIC_TO_CCA3 } from "@/lib/isoNumericMap";
import { formatNumber } from "@/lib/format";
import type { CountrySummary } from "@/types/orbis";

interface WorldMapProps {
  countries: CountrySummary[];
}

interface MapFeature {
  id: string;
  name: string;
  pathD: string;
  country: CountrySummary | null;
  targetCode: string | null;
}

const REGIONS = ["All", "Africa", "Americas", "Asia", "Europe", "Oceania"];

const NAME_ALIASES: Record<string, string> = {
  "united states of america": "united states",
  "dem. rep. congo": "dr congo",
  "central african rep.": "central african republic",
  "s. sudan": "south sudan",
  "eq. guinea": "equatorial guinea",
  "bosnia and herz.": "bosnia and herzegovina",
  "dominican rep.": "dominican republic",
  "solomon is.": "solomon islands",
  "falkland is.": "falkland islands",
  eswatini: "eswatini",
  macedonia: "north macedonia",
  "czech rep.": "czechia",
  "w. sahara": "western sahara",
};

export function WorldMap({ countries }: WorldMapProps) {
  const router = useRouter();
  const [regionFilter, setRegionFilter] = useState("All");
  const [zoom, setZoom] = useState(1);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const { features, graticulePath } = useMemo(() => {
    const byCcn3 = new Map<string, CountrySummary>();
    const byName = new Map<string, CountrySummary>();

    for (const c of countries) {
      if (c.ccn3) {
        byCcn3.set(c.ccn3.padStart(3, "0"), c);
      }
      byName.set(c.name.toLowerCase(), c);
      byName.set(c.officialName.toLowerCase(), c);
    }

    const topology = worldAtlas as unknown as Parameters<typeof feature>[0] & {
      objects: { countries: Parameters<typeof feature>[1] };
    };
    const geoJson = feature(topology, topology.objects.countries) as unknown as GeoJSON.FeatureCollection<
      GeoJSON.Geometry,
      { name?: string }
    >;

    const projection = geoNaturalEarth1().fitSize([960, 440], geoJson);
    const pathGen = geoPath(projection);
    const grat = pathGen(geoGraticule10()) ?? "";

    const mapped: MapFeature[] = geoJson.features
      .map((feat, idx) => {
        const rawId = feat.id !== undefined ? String(feat.id).padStart(3, "0") : `idx-${idx}`;
        const rawName = feat.properties?.name ?? "Territory";
        const aliasName = NAME_ALIASES[rawName.toLowerCase()] ?? rawName.toLowerCase();
        const country =
          byCcn3.get(rawId) ??
          byName.get(rawName.toLowerCase()) ??
          byName.get(aliasName) ??
          null;
        const targetCode = country?.cca3 ?? ISO_NUMERIC_TO_CCA3[rawId] ?? null;
        const pathD = pathGen(feat) ?? "";

        return {
          id: rawId,
          name: country?.name ?? rawName,
          pathD,
          country,
          targetCode,
        };
      })
      .filter((item) => item.pathD.length > 0 && item.id !== "010"); // Exclude Antarctica for cleaner intelligence framing

    return { features: mapped, graticulePath: grat };
  }, [countries]);

  const activeFeature = useMemo(
    () => features.find((f) => f.id === hoveredId) ?? null,
    [features, hoveredId]
  );

  const handleSelect = (feat: MapFeature) => {
    if (feat.targetCode) {
      router.push(`/countries/${feat.targetCode}`);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter map by region"
        >
          {REGIONS.map((region) => {
            const active = regionFilter === region;
            return (
              <button
                key={region}
                type="button"
                onClick={() => setRegionFilter(region)}
                aria-pressed={active}
                className={`h-9 rounded-[4px] border px-3 text-sm font-medium transition-colors ${
                  active
                    ? "border-[#5ab9fc] bg-[#5ab9fc] text-[#0a0d14]"
                    : "border-[color:var(--line)] bg-[#131824] text-[#e9edf3] hover:border-[color:var(--line-strong)]"
                }`}
              >
                {region}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.3).toFixed(1))))}
            aria-label="Zoom in map"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-[color:var(--line)] bg-[#131824] text-[#e9edf3] hover:border-[color:var(--line-strong)]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.3).toFixed(1))))}
            aria-label="Zoom out map"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-[color:var(--line)] bg-[#131824] text-[#e9edf3] hover:border-[color:var(--line-strong)]"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setRegionFilter("All");
            }}
            aria-label="Reset map view"
            className="inline-flex h-9 items-center gap-1.5 rounded-[4px] border border-[color:var(--line)] bg-[#131824] px-3 text-xs font-mono text-[#8891a1] hover:border-[color:var(--line-strong)] hover:text-[#e9edf3]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {zoom.toFixed(1)}x
          </button>
        </div>
      </div>

      <div className="orbis-map-frame flex-1">
        <div className="relative flex-1 overflow-auto">
          <svg
            viewBox="0 0 960 440"
            role="img"
            aria-label="Interactive geopolitical world map"
            className="h-full w-full select-none"
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: "center center",
              transition: "transform 180ms cubic-bezier(.2,.8,.2,1)",
            }}
          >
            <path
              d={graticulePath}
              fill="none"
              stroke="#141c2b"
              strokeWidth="0.6"
            />
            <g>
              {features.map((feat) => {
                const matchesRegion =
                  regionFilter === "All" ||
                  feat.country?.region.toLowerCase() ===
                    regionFilter.toLowerCase();
                const isSelected = hoveredId === feat.id;

                return (
                  <path
                    key={feat.id}
                    d={feat.pathD}
                    tabIndex={feat.targetCode ? 0 : -1}
                    role={feat.targetCode ? "button" : undefined}
                    aria-label={
                      feat.targetCode
                        ? `${feat.name} (${feat.targetCode}) — open country dossier`
                        : feat.name
                    }
                    className={`orbis-map-country ${
                      !matchesRegion ? "orbis-map-country--dim" : ""
                    } ${isSelected ? "orbis-map-country--selected" : ""}`}
                    onMouseEnter={() => setHoveredId(feat.id)}
                    onFocus={() => setHoveredId(feat.id)}
                    onClick={() => handleSelect(feat)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSelect(feat);
                      }
                    }}
                  />
                );
              })}
            </g>
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[color:var(--line)] bg-[#0f141e] px-4 py-3">
          {activeFeature ? (
            <>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <span className="font-mono text-xs text-[#5ab9fc]">
                  {activeFeature.targetCode ?? `ISO-${activeFeature.id}`}
                </span>
                <span className="font-medium text-[#e9edf3]">
                  {activeFeature.name}
                </span>
                {activeFeature.country && (
                  <span className="text-[#8891a1]">
                    {activeFeature.country.region}
                    {activeFeature.country.capital[0]
                      ? ` · Capital: ${activeFeature.country.capital[0]}`
                      : ""}
                    {` · Pop: ${formatNumber(activeFeature.country.population)}`}
                  </span>
                )}
              </div>
              {activeFeature.targetCode && (
                <Link
                  href={`/countries/${activeFeature.targetCode}`}
                  className="inline-flex items-center gap-1 font-mono text-xs text-[#5ab9fc] hover:underline"
                >
                  Open dossier
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </>
          ) : (
            <p className="text-sm text-[#8891a1]">
              Hover or focus any territory on the map to inspect baseline
              metadata and open its country dossier.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
