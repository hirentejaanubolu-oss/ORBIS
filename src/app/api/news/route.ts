import { NextRequest, NextResponse } from "next/server";
import { fetchGlobalHeadlines } from "@/lib/api/rss";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get("region") ?? "All";
  const query = searchParams.get("q") ?? "";
  const limitParam = Number(searchParams.get("limit") ?? "20");
  const limit =
    Number.isFinite(limitParam) && limitParam > 0
      ? Math.min(limitParam, 50)
      : 20;

  const status = await fetchGlobalHeadlines({ region, query, limit });
  return NextResponse.json(status);
}
