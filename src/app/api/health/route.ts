import { NextResponse } from "next/server";
import { isGeminiConfigured } from "@/lib/api/gemini";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    supabaseConfigured: Boolean(getSupabaseServerClient()),
    geminiConfigured: isGeminiConfigured(),
    timestamp: new Date().toISOString(),
  });
}
