import { NextRequest, NextResponse } from "next/server";
import { fetchAllCountries } from "@/lib/api/countries";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") ?? "").trim().toLowerCase();
  const region = (searchParams.get("region") ?? "").trim().toLowerCase();
  const limitParam = Number(searchParams.get("limit") ?? "0");
  const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 300) : 0;

  const { countries, error } = await fetchAllCountries();

  let filtered = countries;

  if (region && region !== "all") {
    filtered = filtered.filter((c) => c.region.toLowerCase() === region);
  }

  if (query) {
    filtered = filtered.filter((c) => {
      const capitalMatch = c.capital.some((cap) =>
        cap.toLowerCase().includes(query)
      );
      return (
        c.name.toLowerCase().includes(query) ||
        c.officialName.toLowerCase().includes(query) ||
        c.cca3.toLowerCase() === query ||
        c.cca2.toLowerCase() === query ||
        capitalMatch
      );
    });
  }

  const total = filtered.length;
  const sliced = limit > 0 ? filtered.slice(0, limit) : filtered;

  return NextResponse.json(
    {
      countries: sliced,
      total,
      source: "REST Countries v3.1",
      error: error ?? null,
    },
    { status: error && countries.length === 0 ? 502 : 200 }
  );
}
