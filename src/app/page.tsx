import Link from "next/link";
import { ArrowUpRight, Database, Globe, Radio, ShieldCheck } from "lucide-react";
import { fetchAllCountries } from "@/lib/api/countries";
import { fetchGlobalHeadlines } from "@/lib/api/rss";
import { formatRelativeDate } from "@/lib/format";
import { CountrySearchBar } from "@/components/CountrySearchBar";
import { WorldMap } from "@/components/WorldMap";
import { HeadlinesPanel } from "@/components/HeadlinesPanel";
import { DevelopmentsSection } from "@/components/DevelopmentsSection";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

const FEATURED_CODES = ["USA", "DEU", "JPN", "IND", "BRA", "GBR"];

export default async function HomePage() {
  const [countriesRes, newsStatus] = await Promise.all([
    fetchAllCountries(),
    fetchGlobalHeadlines({ limit: 6 }),
  ]);

  const countries = countriesRes.countries;
  const featuredCountries = FEATURED_CODES.map((code) =>
    countries.find((c) => c.cca3 === code)
  ).filter((c): c is NonNullable<typeof c> => Boolean(c));

  const leadHeadline = newsStatus.headlines[0] ?? null;

  return (
    <>
      <main id="top">
        {/* HERO: 100svh on desktop */}
        <section
          className="hero hero--split"
          data-enter=""
          aria-labelledby="hero-h"
        >
          <div className="wrap">
            <div className="hero-text grid hero-split">
              <div className="hero-copy span-6">
                <p className="hero-notice">
                  <strong>{countries.length || 250}</strong> territorial
                  profiles · Open-data terminal
                </p>
                <h1 id="hero-h" data-moment="liquid-type">
                  Global geopolitical intelligence
                </h1>
                <p className="hero__lead">
                  Search sovereign dossiers, inspect World Bank macroeconomic
                  series, and monitor live public RSS headlines in one dark
                  workspace.
                </p>

                <CountrySearchBar initialCountries={countries} />

                <div className="btn-row">
                  <Link className="btn btn--primary" href="/countries">
                    Browse countries
                    <svg
                      className="m-arrow"
                      viewBox="0 0 12 12"
                      aria-hidden="true"
                    >
                      <path className="m-arrow__stem" d="M1 6h8" />
                      <path
                        className="m-arrow__head"
                        d="M4.5 2.5 8 6l-3.5 3.5"
                      />
                    </svg>
                  </Link>
                  <Link className="btn btn--secondary" href="/compare">
                    Compare states
                  </Link>
                </div>

                <dl className="hero-facts">
                  <div>
                    <dt>Profiles</dt>
                    <dd className="mono">{countries.length || "API ready"}</dd>
                  </div>
                  <div>
                    <dt>Macro data</dt>
                    <dd className="mono">World Bank v2</dd>
                  </div>
                  <div>
                    <dt>Briefings</dt>
                    <dd className="mono">RSS + Gemini</dd>
                  </div>
                </dl>
              </div>

              <div className="hero-visual frame frame--photo span-6 start-7">
                <div
                  className="orbis-telemetry"
                  data-visual=""
                  aria-label="Orbis open-data status and quick country index"
                >
                  <div className="flex items-center justify-between border-b border-[color:var(--line)] pb-3">
                    <div className="flex items-center gap-2 font-mono text-xs text-[#e9edf3]">
                      <Globe
                        className="h-4 w-4 text-[#5ab9fc]"
                        aria-hidden="true"
                      />
                      <span>ORBIS // TELEMETRY</span>
                    </div>
                    <span className="ly-live font-mono text-xs">
                      {countries.length > 0 ? "LIVE APIS" : "STANDBY"}
                    </span>
                  </div>

                  <div className="grid gap-3">
                    <p className="t-label muted">Connected open-data feeds</p>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center justify-between border-b border-[color:var(--line)] pb-2">
                        <span className="inline-flex items-center gap-2 text-[#e9edf3]">
                          <Database
                            className="h-3.5 w-3.5 text-[#5ab9fc]"
                            aria-hidden="true"
                          />
                          REST Countries v3.1
                        </span>
                        <span className="font-mono text-xs text-[#8891a1]">
                          {countries.length > 0
                            ? `${countries.length} records`
                            : "Offline / retry"}
                        </span>
                      </li>
                      <li className="flex items-center justify-between border-b border-[color:var(--line)] pb-2">
                        <span className="inline-flex items-center gap-2 text-[#e9edf3]">
                          <Radio
                            className="h-3.5 w-3.5 text-[#5ab9fc]"
                            aria-hidden="true"
                          />
                          Public RSS Headliner
                        </span>
                        <span className="font-mono text-xs text-[#8891a1]">
                          {newsStatus.sourcesSucceeded}/
                          {newsStatus.sourcesChecked} feeds active
                        </span>
                      </li>
                      <li className="flex items-center justify-between pb-1">
                        <span className="inline-flex items-center gap-2 text-[#e9edf3]">
                          <ShieldCheck
                            className="h-3.5 w-3.5 text-[#5ab9fc]"
                            aria-hidden="true"
                          />
                          Server-Side Gemini &amp; Supabase
                        </span>
                        <span className="font-mono text-xs text-[#8891a1]">
                          Zero client secrets
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="t-label muted">Quick country dossiers</p>
                      <Link
                        href="/countries"
                        className="font-mono text-xs text-[#5ab9fc] hover:underline"
                      >
                        Directory &rarr;
                      </Link>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(featuredCountries.length > 0
                        ? featuredCountries
                        : FEATURED_CODES.map((cca3) => ({
                            cca3,
                            name: cca3,
                            region: "Dossier",
                          }))
                      ).map((c) => (
                        <Link
                          key={c.cca3}
                          href={`/countries/${c.cca3}`}
                          className="flex items-center justify-between rounded-[4px] border border-[color:var(--line)] bg-[#0c1018] px-2.5 py-2 text-xs transition-colors hover:border-[#5ab9fc]"
                        >
                          <span className="truncate font-medium text-[#e9edf3]">
                            {c.name}
                          </span>
                          <span className="ml-1 font-mono text-[11px] text-[#5ab9fc]">
                            {c.cca3}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[4px] border border-[color:var(--line)] bg-[#0c1018] p-3">
                    <div className="mb-1 flex items-center justify-between font-mono text-[11px] text-[#8891a1]">
                      <span>LATEST RSS DISPATCH</span>
                      <span>
                        {leadHeadline
                          ? `${leadHeadline.sourceName} · ${formatRelativeDate(
                              leadHeadline.publishedAt
                            )}`
                          : "Awaiting live RSS sync"}
                      </span>
                    </div>
                    {leadHeadline ? (
                      <a
                        href={leadHeadline.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-start justify-between gap-2 text-sm font-medium text-[#e9edf3] hover:text-[#5ab9fc]"
                      >
                        <span className="line-clamp-2">
                          {leadHeadline.title}
                        </span>
                        <ArrowUpRight
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#5ab9fc]"
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      <p className="text-sm text-[#8891a1]">
                        No cached headline available yet. Visit News to sync
                        live public RSS feeds.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: Interactive World Map */}
        <section
          className="section"
          id="world-map"
          aria-labelledby="map-h"
        >
          <div className="wrap">
            <div className="section-head section-head--split">
              <div>
                <h2 id="map-h">
                  Interactive world map.{" "}
                  <span className="muted">
                    Hover a state to inspect, click to open its dossier.
                  </span>
                </h2>
              </div>
              <Link className="link" href="/countries">
                View all territories
              </Link>
            </div>
            <div className="fill">
              <WorldMap countries={countries} />
            </div>
          </div>
        </section>

        {/* SECTION 3 (.g2 = 2 screens): Latest Global Headlines + Featured Developments */}
        <section
          className="section g2"
          id="briefings"
          aria-labelledby="headlines-h"
        >
          <div className="wrap">
            <div className="group" id="headlines">
              <div className="section-head">
                <h2 id="headlines-h">
                  Latest global headlines.{" "}
                  <span className="muted">
                    Headlines, dates, and source links from public RSS feeds.
                  </span>
                </h2>
              </div>
              <HeadlinesPanel initialStatus={newsStatus} />
            </div>

            <div className="group" id="developments">
              <div className="section-head">
                <h2>
                  Featured developments.{" "}
                  <span className="muted">
                    Structured intelligence modules powered by open public data.
                  </span>
                </h2>
              </div>
              <DevelopmentsSection />
            </div>
          </div>
        </section>
      </main>
      <Footer variant="closing" />
    </>
  );
}
