"use client";

import { useState } from "react";
import { Send, Loader2, ShieldCheck, AlertTriangle } from "lucide-react";
import type { AssistantMessage, CountrySummary } from "@/types/orbis";

interface AssistantWorkspaceProps {
  countries: CountrySummary[];
  geminiConfigured: boolean;
  defaultCountry?: string;
}

const SAMPLE_PROMPTS = [
  "Summarize the latest geopolitical developments visible in today's public RSS headlines.",
  "Compare demographic scale and macroeconomic indicators for this country using World Bank data.",
  "What regional security or trade themes appear across today's UN News and BBC World headlines?",
];

export function AssistantWorkspace({
  countries,
  geminiConfigured,
  defaultCountry = "",
}: AssistantWorkspaceProps) {
  const [countryCode, setCountryCode] = useState(defaultCountry);
  const [includeHeadlines, setIncludeHeadlines] = useState(true);
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitQuery = async (textToSend?: string) => {
    const trimmed = (textToSend ?? prompt).trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg: AssistantMessage = {
      role: "user",
      content: trimmed,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setPrompt("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: trimmed,
          countryCode: countryCode || undefined,
          includeHeadlines,
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        sources?: Array<{ label: string; url: string }>;
        timestamp?: string;
        error?: string;
      };

      if (!res.ok) {
        setError(data.error ?? "Assistant request failed.");
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply ?? "",
            sources: data.sources ?? [],
            timestamp: data.timestamp ?? new Date().toISOString(),
          },
        ]);
      }
    } catch {
      setError("Network error calling /api/assistant.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid">
      <aside className="card span-4 space-y-5 self-start">
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-mono text-xs text-[#5ab9fc]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>SERVER-SIDE GROUNDING</span>
          </div>
          <h2>Analysis context</h2>
          <p className="text-sm text-[#8891a1]">
            Queries run exclusively via server-side Route Handlers using
            verified open-data inputs.
          </p>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="assistant-country"
            className="block font-mono text-xs text-[#8891a1]"
          >
            OPTIONAL COUNTRY DOSSIER
          </label>
          <select
            id="assistant-country"
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            className="h-11 w-full rounded-[4px] border border-[color:var(--line-strong)] bg-[#0c1018] px-3 text-sm text-[#e9edf3]"
          >
            <option value="">Global (no specific country)</option>
            {countries.map((c) => (
              <option key={c.cca3} value={c.cca3}>
                {c.name} ({c.cca3})
              </option>
            ))}
          </select>
        </div>

        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-sm text-[#e9edf3]">
          <input
            type="checkbox"
            checked={includeHeadlines}
            onChange={(e) => setIncludeHeadlines(e.target.checked)}
            className="h-4 w-4 accent-[#5ab9fc]"
          />
          Attach live public RSS headlines
        </label>

        <div className="space-y-2 border-t border-[color:var(--line)] pt-4">
          <p className="font-mono text-xs text-[#8891a1]">STARTER QUERIES</p>
          <div className="flex flex-col gap-2">
            {SAMPLE_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setPrompt(q)}
                className="rounded-[4px] border border-[color:var(--line)] bg-[#0c1018] p-2.5 text-left text-xs text-[#e9edf3] hover:border-[#5ab9fc]"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </aside>

      <section className="card span-8 flex min-h-[460px] flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[color:var(--line)] pb-3">
            <span className="font-mono text-xs text-[#8891a1]">
              ORBIS // GEMINI ANALYST
            </span>
            <span
              className={`font-mono text-xs ${
                geminiConfigured ? "text-[#5ab9fc]" : "text-[#8891a1]"
              }`}
            >
              {geminiConfigured
                ? "GEMINI API CONNECTED"
                : "GEMINI_API_KEY NOT SET"}
            </span>
          </div>

          {!geminiConfigured && (
            <div className="flex items-start gap-3 rounded-[4px] border border-[color:var(--line-strong)] bg-[#0c1018] p-4 text-sm">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#5ab9fc]"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="font-medium text-[#e9edf3]">
                  Server API key required for live synthesis
                </p>
                <p className="text-[#8891a1]">
                  Add <code className="font-mono text-[#e9edf3]">GEMINI_API_KEY</code>{" "}
                  to <code className="font-mono text-[#e9edf3]">.env.local</code>{" "}
                  and restart the server. Keys remain strictly on the server
                  and are never exposed to client code.
                </p>
              </div>
            </div>
          )}

          {messages.length === 0 ? (
            <div className="py-10 text-sm text-[#8891a1]">
              Ask a geopolitical or macroeconomic question below. Orbis attaches
              REST Countries, World Bank Open Data, and live RSS headline
              records before calling Gemini on the server.
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg, idx) => (
                <div
                  key={`${msg.timestamp}-${idx}`}
                  className={`rounded-[4px] border p-4 text-sm ${
                    msg.role === "user"
                      ? "border-[color:var(--line)] bg-[#0c1018]"
                      : "border-[#5ab9fc]/35 bg-[#101725]"
                  }`}
                >
                  <p className="mb-1.5 font-mono text-xs text-[#5ab9fc]">
                    {msg.role === "user" ? "ANALYST QUERY" : "ORBIS BRIEFING"}
                  </p>
                  <div className="whitespace-pre-line leading-relaxed text-[#e9edf3]">
                    {msg.content}
                  </div>
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2 border-t border-[color:var(--line)] pt-2">
                      {msg.sources.map((src) => (
                        <span
                          key={src.label}
                          className="font-mono text-xs text-[#8891a1]"
                        >
                          [{src.label}]
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {error && (
            <p className="rounded-[4px] border border-red-400/30 bg-red-950/30 p-3 text-sm text-red-200">
              {error}
            </p>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitQuery();
          }}
          className="flex flex-col gap-3 border-t border-[color:var(--line)] pt-4 sm:flex-row"
        >
          <label htmlFor="assistant-prompt" className="sr-only">
            Enter geopolitical question
          </label>
          <input
            id="assistant-prompt"
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask about country indicators or recent global RSS headlines..."
            className="h-11 flex-1 rounded-[4px] border border-[color:var(--line-strong)] bg-[#0c1018] px-3 text-sm text-[#e9edf3] outline-none focus:border-[#5ab9fc]"
          />
          <button
            type="submit"
            disabled={loading || prompt.trim().length < 3}
            className="btn btn--primary"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            {loading ? "Analyzing" : "Run briefing"}
          </button>
        </form>
      </section>
    </div>
  );
}
