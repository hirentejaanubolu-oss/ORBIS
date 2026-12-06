import "server-only";
import type {
  WorldBankCountryMetrics,
  WorldBankIndicatorPoint,
} from "@/types/orbis";

type WorldBankResponse = [
  { page?: number; pages?: number; total?: number } | undefined,
  Array<{ date?: string; value?: number | null }> | undefined,
];

async function fetchIndicatorSeries(
  cca3: string,
  indicator: string,
  perPage = 10
): Promise<WorldBankIndicatorPoint[]> {
  try {
    const url = `https://api.worldbank.org/v2/country/${encodeURIComponent(
      cca3.toLowerCase()
    )}/indicator/${encodeURIComponent(indicator)}?format=json&per_page=${perPage}`;

    const res = await fetch(url, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(7000),
    });

    if (!res.ok) return [];
    const json = (await res.json()) as WorldBankResponse;
    const rows = Array.isArray(json) && Array.isArray(json[1]) ? json[1] : [];

    return rows
      .filter((row) => typeof row.date === "string" && row.value !== null)
      .map((row) => ({
        year: String(row.date),
        value: typeof row.value === "number" ? row.value : null,
      }));
  } catch {
    return [];
  }
}

export async function fetchWorldBankMetrics(
  cca3: string
): Promise<WorldBankCountryMetrics> {
  const code = cca3.trim().toUpperCase();
  const [gdpSeries, gdpPerCapita, population, inflation, lifeExpectancy] =
    await Promise.all([
      fetchIndicatorSeries(code, "NY.GDP.MKTP.CD", 12),
      fetchIndicatorSeries(code, "NY.GDP.PCAP.CD", 8),
      fetchIndicatorSeries(code, "SP.POP.TOTL", 8),
      fetchIndicatorSeries(code, "FP.CPI.TOTL.ZG", 8),
      fetchIndicatorSeries(code, "SP.DYN.LE00.IN", 8),
    ]);

  return {
    cca3: code,
    gdpUsd: gdpSeries[0] ?? null,
    gdpPerCapitaUsd: gdpPerCapita[0] ?? null,
    populationTotal: population[0] ?? null,
    inflationPct: inflation[0] ?? null,
    lifeExpectancyYears: lifeExpectancy[0] ?? null,
    gdpSeries: gdpSeries.slice(0, 6).reverse(),
  };
}
