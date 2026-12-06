import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { fetchCountryByCode } from "@/lib/api/countries";
import { fetchWorldBankMetrics } from "@/lib/api/worldbank";
import { fetchGlobalHeadlines } from "@/lib/api/rss";
import {
  generateGeopoliticalBriefing,
  isGeminiConfigured,
} from "@/lib/api/gemini";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { formatCompactCurrency, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    configured: isGeminiConfigured(),
    model: process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash",
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      prompt?: string;
      countryCode?: string;
      includeHeadlines?: boolean;
    };

    const prompt = (body.prompt ?? "").trim();
    if (!prompt || prompt.length < 3) {
      return NextResponse.json(
        { error: "Provide a specific analytical question (at least 3 characters)." },
        { status: 400 }
      );
    }

    if (!isGeminiConfigured()) {
      return NextResponse.json(
        {
          configured: false,
          error:
            "GEMINI_API_KEY is not set on the server. Add it to .env.local to activate live Gemini geopolitical synthesis.",
        },
        { status: 503 }
      );
    }

    const contextBlocks: string[] = [];
    const sources: Array<{ label: string; url: string }> = [];

    if (body.countryCode && body.countryCode.trim()) {
      const code = body.countryCode.trim().toUpperCase();
      const { country } = await fetchCountryByCode(code);
      if (country) {
        const wb = await fetchWorldBankMetrics(country.cca3);
        contextBlocks.push(
          [
            `Country: ${country.name} (${country.officialName}, ISO ${country.cca3})`,
            `Region: ${country.region}${country.subregion ? ` / ${country.subregion}` : ""}`,
            `Capital: ${country.capital.join(", ") || "N/A"}`,
            `Population (REST Countries): ${formatNumber(country.population)}`,
            `Area: ${formatNumber(country.area)} km²`,
            `Borders: ${country.borders.join(", ") || "None / Island"}`,
            `GDP (World Bank ${wb.gdpUsd?.year ?? "N/A"}): ${formatCompactCurrency(wb.gdpUsd?.value)}`,
            `GDP per capita (${wb.gdpPerCapitaUsd?.year ?? "N/A"}): ${wb.gdpPerCapitaUsd?.value ? `$${formatNumber(Math.round(wb.gdpPerCapitaUsd.value))}` : "Unavailable"}`,
            `Inflation (${wb.inflationPct?.year ?? "N/A"}): ${wb.inflationPct?.value !== null && wb.inflationPct?.value !== undefined ? `${wb.inflationPct.value.toFixed(2)}%` : "Unavailable"}`,
          ].join("\n")
        );
        sources.push(
          {
            label: `REST Countries (${country.cca3})`,
            url: `https://restcountries.com/v3.1/alpha/${country.cca3}`,
          },
          {
            label: `World Bank (${country.cca3})`,
            url: `https://data.worldbank.org/country/${country.cca3}`,
          }
        );
      }
    }

    if (body.includeHeadlines !== false) {
      const news = await fetchGlobalHeadlines({ limit: 8 });
      if (news.headlines.length > 0) {
        contextBlocks.push(
          [
            "Latest Public RSS Headlines:",
            ...news.headlines.map(
              (h) =>
                `- [${h.sourceName}] ${h.title} (${h.publishedAt ?? "undated"})`
            ),
          ].join("\n")
        );
        sources.push({
          label: "Public RSS Headline Index",
          url: "/news",
        });
      }
    }

    const { text, model } = await generateGeopoliticalBriefing({
      prompt,
      contextSummary: contextBlocks.join("\n\n"),
    });

    const supabase = getSupabaseServerClient();
    if (supabase) {
      try {
        const promptHash = createHash("sha256")
          .update(`${body.countryCode ?? "global"}::${prompt}`)
          .digest("hex")
          .slice(0, 24);
        await supabase.from("ai_briefings").insert({
          country_cca3: body.countryCode?.toUpperCase() || null,
          prompt_hash: promptHash,
          prompt_text: prompt,
          response_text: text,
          sources,
          model,
        });
      } catch {
        // Non-fatal if Supabase table not yet initialized
      }
    }

    return NextResponse.json({
      configured: true,
      reply: text,
      model,
      sources,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unable to process assistant request",
      },
      { status: 500 }
    );
  }
}
