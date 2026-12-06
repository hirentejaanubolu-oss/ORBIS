export interface CountrySummary {
  cca3: string;
  cca2: string;
  ccn3: string;
  name: string;
  officialName: string;
  region: string;
  subregion: string;
  capital: string[];
  population: number;
  area: number;
  flagSvg: string;
  flagPng: string;
  latlng: [number, number] | [];
  borders: string[];
  languages: string[];
  currencies: Array<{ code: string; name: string; symbol: string }>;
  independent?: boolean;
  unMember?: boolean;
}

export interface WorldBankIndicatorPoint {
  year: string;
  value: number | null;
}

export interface WorldBankCountryMetrics {
  cca3: string;
  gdpUsd: WorldBankIndicatorPoint | null;
  gdpPerCapitaUsd: WorldBankIndicatorPoint | null;
  populationTotal: WorldBankIndicatorPoint | null;
  inflationPct: WorldBankIndicatorPoint | null;
  lifeExpectancyYears: WorldBankIndicatorPoint | null;
  gdpSeries: WorldBankIndicatorPoint[];
}

export interface WikipediaSummary {
  title: string;
  extract: string;
  description?: string;
  pageUrl: string;
  thumbnailUrl?: string;
}

export interface NewsHeadline {
  id: string;
  title: string;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string | null;
  region: string;
  aiSummary?: string | null;
}

export interface NewsFeedStatus {
  headlines: NewsHeadline[];
  sourcesChecked: number;
  sourcesSucceeded: number;
  fetchedAt: string;
  storageMode: "supabase" | "live-rss";
  error?: string;
}

export interface AssistantMessage {
  role: "user" | "assistant";
  content: string;
  sources?: Array<{ label: string; url: string }>;
  timestamp: string;
}
