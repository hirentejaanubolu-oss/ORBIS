import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { fetchCountryByCode } from "@/lib/api/countries";
import { fetchWorldBankMetrics } from "@/lib/api/worldbank";
import { fetchWikipediaSummary } from "@/lib/api/wikipedia";
import { fetchGlobalHeadlines } from "@/lib/api/rss";
import {
  formatAreaKm2,
  formatCompactCurrency,
  formatNumber,
  formatRelativeDate,
} from "@/lib/format";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function CountryDossierPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const { country, error } = await fetchCountryByCode(code);

  if (!country) {
    return (
      <>
        <main id="top" className="orbis-page">
          <div className="wrap space-y-6">
            <Link className="link text-sm" href="/countries">
              Back to countries
            </Link>
            <div className="card">
              <h1>Territory dossier unavailable</h1>
              <p>
                {error ??
                  `No profile was returned for ISO code "${code.toUpperCase()}".`}
              </p>
            </div>
          </div>
        </main>
        <Footer variant="compact" />
      </>
    );
  }

  const [worldBank, wikipedia, newsStatus] = await Promise.all([
    fetchWorldBankMetrics(country.cca3),
    fetchWikipediaSummary(country.name),
    fetchGlobalHeadlines({ query: country.name, limit: 6 }),
  ]);

  return (
    <>
      <main id="top" className="orbis-page">
        <div className="wrap space-y-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/countries"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#8891a1] hover:text-[#e9edf3]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              All countries
            </Link>
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/compare?a=${country.cca3}`}
                className="btn btn--secondary btn--sm"
              >
                Compare state
              </Link>
              <Link
                href={`/assistant?country=${country.cca3}`}
                className="btn btn--primary btn--sm"
              >
                Analyze in AI Analyst
              </Link>
            </div>
          </div>

          <header className="flex flex-col gap-6 border-b border-[color:var(--line)] pb-8 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-5">
              {country.flagSvg && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={country.flagSvg}
                  alt={`Flag of ${country.name}`}
                  width={88}
                  height={58}
                  className="h-[58px] w-[88px] shrink-0 rounded-[4px] border border-[color:var(--line)] object-cover"
                />
              )}
              <div className="space-y-1">
                <p className="font-mono text-xs text-[#5ab9fc]">
                  {country.cca3} · {country.cca2} · {country.region}
                  {country.subregion ? ` / ${country.subregion}` : ""}
                </p>
                <h1>{country.name}</h1>
                <p className="text-base text-[#8891a1]">
                  {country.officialName}
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <dt className="font-mono text-xs text-[#8891a1]">CAPITAL</dt>
                <dd className="text-base font-medium text-[#e9edf3]">
                  {country.capital.join(", ") || "N/A"}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-xs text-[#8891a1]">POPULATION</dt>
                <dd className="font-mono text-base text-[#e9edf3]">
                  {formatNumber(country.population)}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-xs text-[#8891a1]">AREA</dt>
                <dd className="font-mono text-base text-[#e9edf3]">
                  {formatAreaKm2(country.area)}
                </dd>
              </div>
            </dl>
          </header>

          {/* World Bank Open Data */}
          <section aria-labelledby="wb-heading" className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="wb-heading" className="text-2xl">
                World Bank indicators
              </h2>
              <span className="font-mono text-xs text-[#8891a1]">
                SOURCE: WORLD BANK OPEN DATA API V2
              </span>
            </div>

            <div className="grid">
              <div className="card span-3">
                <span className="font-mono text-xs text-[#8891a1]">
                  GDP (CURRENT USD)
                </span>
                <p className="t-stat mt-1">
                  {formatCompactCurrency(worldBank.gdpUsd?.value)}
                </p>
                <span className="font-mono text-xs text-[#5ab9fc]">
                  {worldBank.gdpUsd ? `Year ${worldBank.gdpUsd.year}` : "No series"}
                </span>
              </div>

              <div className="card span-3">
                <span className="font-mono text-xs text-[#8891a1]">
                  GDP PER CAPITA
                </span>
                <p className="t-stat mt-1">
                  {worldBank.gdpPerCapitaUsd?.value
                    ? `$${formatNumber(Math.round(worldBank.gdpPerCapitaUsd.value))}`
                    : "Unavailable"}
                </p>
                <span className="font-mono text-xs text-[#5ab9fc]">
                  {worldBank.gdpPerCapitaUsd
                    ? `Year ${worldBank.gdpPerCapitaUsd.year}`
                    : "No series"}
                </span>
              </div>

              <div className="card span-3">
                <span className="font-mono text-xs text-[#8891a1]">
                  INFLATION (CPI %)
                </span>
                <p className="t-stat mt-1">
                  {worldBank.inflationPct?.value !== null &&
                  worldBank.inflationPct?.value !== undefined
                    ? `${worldBank.inflationPct.value.toFixed(1)}%`
                    : "Unavailable"}
                </p>
                <span className="font-mono text-xs text-[#5ab9fc]">
                  {worldBank.inflationPct
                    ? `Year ${worldBank.inflationPct.year}`
                    : "No series"}
                </span>
              </div>

              <div className="card span-3">
                <span className="font-mono text-xs text-[#8891a1]">
                  LIFE EXPECTANCY
                </span>
                <p className="t-stat mt-1">
                  {worldBank.lifeExpectancyYears?.value
                    ? `${worldBank.lifeExpectancyYears.value.toFixed(1)} yrs`
                    : "Unavailable"}
                </p>
                <span className="font-mono text-xs text-[#5ab9fc]">
                  {worldBank.lifeExpectancyYears
                    ? `Year ${worldBank.lifeExpectancyYears.year}`
                    : "No series"}
                </span>
              </div>
            </div>
          </section>

          {/* Sovereign metadata & Wikipedia context */}
          <div className="grid">
            <section className="card span-6 space-y-4">
              <div className="flex items-baseline justify-between">
                <h2 className="text-xl">State metadata</h2>
                <span className="font-mono text-xs text-[#8891a1]">
                  REST COUNTRIES
                </span>
              </div>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4 border-b border-[color:var(--line)] pb-2">
                  <dt className="text-[#8891a1]">UN Member</dt>
                  <dd className="font-mono text-[#e9edf3]">
                    {country.unMember === true
                      ? "Yes"
                      : country.unMember === false
                        ? "No"
                        : "Unspecified"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[color:var(--line)] pb-2">
                  <dt className="text-[#8891a1]">Languages</dt>
                  <dd className="text-right text-[#e9edf3]">
                    {country.languages.join(", ") || "Unavailable"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[color:var(--line)] pb-2">
                  <dt className="text-[#8891a1]">Currencies</dt>
                  <dd className="text-right text-[#e9edf3]">
                    {country.currencies
                      .map((c) => `${c.name} (${c.code})`)
                      .join(", ") || "Unavailable"}
                  </dd>
                </div>
                <div className="space-y-2">
                  <dt className="text-[#8891a1]">Land Borders</dt>
                  <dd className="flex flex-wrap gap-2">
                    {country.borders.length > 0 ? (
                      country.borders.map((borderCode) => (
                        <Link
                          key={borderCode}
                          href={`/countries/${borderCode}`}
                          className="rounded-[4px] border border-[color:var(--line)] bg-[#0c1018] px-2.5 py-1 font-mono text-xs text-[#5ab9fc] hover:border-[#5ab9fc]"
                        >
                          {borderCode}
                        </Link>
                      ))
                    ) : (
                      <span className="text-[#8891a1]">
                        None / Island territory
                      </span>
                    )}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="card span-6 justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-xl">Wikipedia context</h2>
                  <span className="font-mono text-xs text-[#8891a1]">
                    WIKIPEDIA REST
                  </span>
                </div>
                {wikipedia ? (
                  <>
                    <p className="text-sm leading-relaxed text-[#e9edf3]">
                      {wikipedia.extract}
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-[#8891a1]">
                    Wikipedia REST summary could not be retrieved for{" "}
                    {country.name}.
                  </p>
                )}
              </div>
              {wikipedia && (
                <div>
                  <a
                    href={wikipedia.pageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#5ab9fc] hover:underline"
                  >
                    Read full Wikipedia entry
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </section>
          </div>

          {/* Country RSS Headlines */}
          <section aria-labelledby="country-news-h" className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="country-news-h" className="text-2xl">
                Matching public RSS headlines
              </h2>
              <Link className="link text-sm" href="/news">
                All global headlines
              </Link>
            </div>
            {newsStatus.headlines.length === 0 ? (
              <div className="card">
                <p className="text-sm text-[#8891a1]">
                  No recent headlines in the live public RSS index matched &ldquo;
                  {country.name}&rdquo;.
                </p>
              </div>
            ) : (
              <div className="grid">
                {newsStatus.headlines.map((item) => (
                  <article
                    key={item.id}
                    className="card span-4 justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between font-mono text-xs text-[#8891a1]">
                        <span className="text-[#5ab9fc]">{item.sourceName}</span>
                        <span>{formatRelativeDate(item.publishedAt)}</span>
                      </div>
                      <h3 className="text-base font-medium leading-snug">
                        {item.title}
                      </h3>
                    </div>
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 text-sm text-[#e9edf3] hover:text-[#5ab9fc]"
                    >
                      Open source
                      <ExternalLink
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    </a>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
      <Footer variant="compact" />
    </>
  );
}
