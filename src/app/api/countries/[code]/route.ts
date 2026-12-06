import { NextRequest, NextResponse } from "next/server";
import { fetchCountryByCode } from "@/lib/api/countries";
import { fetchWorldBankMetrics } from "@/lib/api/worldbank";
import { fetchWikipediaSummary } from "@/lib/api/wikipedia";
import { fetchGlobalHeadlines } from "@/lib/api/rss";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const { country, error } = await fetchCountryByCode(code);

  if (!country) {
    return NextResponse.json(
      { error: error ?? "Country not found" },
      { status: 404 }
    );
  }

  const [worldBank, wikipedia, newsStatus] = await Promise.all([
    fetchWorldBankMetrics(country.cca3),
    fetchWikipediaSummary(country.name),
    fetchGlobalHeadlines({ query: country.name, limit: 6 }),
  ]);

  return NextResponse.json({
    country,
    worldBank,
    wikipedia,
    headlines: newsStatus.headlines,
  });
}
