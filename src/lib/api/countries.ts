import "server-only";
import type { CountrySummary } from "@/types/orbis";

interface RestCountryRaw {
  cca3?: string;
  cca2?: string;
  ccn3?: string;
  name?: {
    common?: string;
    official?: string;
  };
  region?: string;
  subregion?: string;
  capital?: string[];
  population?: number;
  area?: number;
  flags?: {
    svg?: string;
    png?: string;
  };
  latlng?: number[];
  borders?: string[];
  languages?: Record<string, string>;
  currencies?: Record<string, { name?: string; symbol?: string }>;
  independent?: boolean;
  unMember?: boolean;
}

const LIST_FIELDS =
  "cca3,cca2,ccn3,name,region,subregion,capital,population,area,flags,latlng,independent,unMember";

const DETAIL_FIELDS =
  "cca3,cca2,ccn3,name,region,subregion,capital,population,area,flags,latlng,borders,languages,currencies,independent,unMember";

function normalizeCountry(raw: RestCountryRaw): CountrySummary {
  const latlng =
    Array.isArray(raw.latlng) && raw.latlng.length >= 2
      ? ([raw.latlng[0], raw.latlng[1]] as [number, number])
      : ([] as []);

  const currencies = raw.currencies
    ? Object.entries(raw.currencies).map(([code, val]) => ({
        code,
        name: val.name ?? code,
        symbol: val.symbol ?? "",
      }))
    : [];

  return {
    cca3: (raw.cca3 ?? "").toUpperCase(),
    cca2: (raw.cca2 ?? "").toUpperCase(),
    ccn3: raw.ccn3 ?? "",
    name: raw.name?.common ?? "Unknown",
    officialName: raw.name?.official ?? raw.name?.common ?? "Unknown",
    region: raw.region ?? "Unknown",
    subregion: raw.subregion ?? "",
    capital: Array.isArray(raw.capital) ? raw.capital : [],
    population: typeof raw.population === "number" ? raw.population : 0,
    area: typeof raw.area === "number" ? raw.area : 0,
    flagSvg: raw.flags?.svg ?? "",
    flagPng: raw.flags?.png ?? "",
    latlng,
    borders: Array.isArray(raw.borders) ? raw.borders : [],
    languages: raw.languages ? Object.values(raw.languages) : [],
    currencies,
    independent: raw.independent,
    unMember: raw.unMember,
  };
}

export async function fetchAllCountries(): Promise<{
  countries: CountrySummary[];
  error?: string;
}> {
  try {
    const res = await fetch(
      `https://restcountries.com/v3.1/all?fields=${LIST_FIELDS}`,
      {
        next: { revalidate: 86400 },
        headers: {
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!res.ok) {
      return {
        countries: [],
        error: `REST Countries returned HTTP ${res.status}`,
      };
    }

    const data = (await res.json()) as RestCountryRaw[];
    const countries = data
      .filter((item) => item.cca3 && item.name?.common)
      .map(normalizeCountry)
      .sort((a, b) => a.name.localeCompare(b.name));

    return { countries };
  } catch (err) {
    return {
      countries: [],
      error:
        err instanceof Error
          ? err.message
          : "Unable to reach REST Countries API",
    };
  }
}

export async function fetchCountryByCode(code: string): Promise<{
  country: CountrySummary | null;
  error?: string;
}> {
  const cleanCode = code.trim().toUpperCase();
  if (!/^[A-Z0-9]{2,3}$/.test(cleanCode)) {
    return { country: null, error: "Invalid ISO country code" };
  }

  try {
    const res = await fetch(
      `https://restcountries.com/v3.1/alpha/${encodeURIComponent(cleanCode)}?fields=${DETAIL_FIELDS}`,
      {
        next: { revalidate: 86400 },
        headers: {
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!res.ok) {
      if (res.status === 404) {
        return { country: null, error: `Country code ${cleanCode} not found` };
      }
      return {
        country: null,
        error: `REST Countries returned HTTP ${res.status}`,
      };
    }

    const payload = (await res.json()) as RestCountryRaw | RestCountryRaw[];
    const raw = Array.isArray(payload) ? payload[0] : payload;
    if (!raw || !raw.cca3) {
      return { country: null, error: `Country code ${cleanCode} not found` };
    }

    return { country: normalizeCountry(raw) };
  } catch (err) {
    return {
      country: null,
      error:
        err instanceof Error
          ? err.message
          : "Unable to reach REST Countries API",
    };
  }
}
