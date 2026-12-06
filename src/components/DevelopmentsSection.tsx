import Link from "next/link";
import { Globe2, BarChart3, Newspaper, Bot } from "lucide-react";

const DEVELOPMENTS = [
  {
    id: "macro-compare",
    tag: "WORLD BANK OPEN DATA",
    title: "Compare sovereign macroeconomic series",
    description:
      "Inspect official GDP, GDP per capita, CPI inflation, and life expectancy across countries side by side.",
    href: "/compare",
    cta: "Compare countries",
    icon: BarChart3,
  },
  {
    id: "rss-briefings",
    tag: "PUBLIC RSS + SUPABASE",
    title: "Monitor regional headline streams",
    description:
      "Filter verified RSS headlines from UN News, BBC World, Al Jazeera, and France 24 without copying full articles.",
    href: "/news",
    cta: "Open news stream",
    icon: Newspaper,
  },
  {
    id: "gemini-synthesis",
    tag: "SERVER-SIDE GEMINI",
    title: "Generate grounded analyst briefings",
    description:
      "Ask structured questions anchored in REST Countries metadata, World Bank indicators, and current headlines.",
    href: "/assistant",
    cta: "Open AI Analyst",
    icon: Bot,
  },
];

export function DevelopmentsSection() {
  return (
    <div className="grid">
      {DEVELOPMENTS.map((item) => {
        const Icon = item.icon;
        return (
          <article key={item.id} className="card span-4 justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#5ab9fc]">
                  {item.tag}
                </span>
                <Icon
                  className="h-4 w-4 text-[#8891a1]"
                  aria-hidden="true"
                />
              </div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
            <div className="pt-2">
              <Link className="link text-sm" href={item.href}>
                {item.cta}
              </Link>
            </div>
          </article>
        );
      })}
      <div className="span-12 flex flex-wrap items-center justify-between gap-3 border-t border-[color:var(--line)] pt-4">
        <span className="inline-flex items-center gap-2 font-mono text-xs text-[#8891a1]">
          <Globe2 className="h-3.5 w-3.5 text-[#5ab9fc]" aria-hidden="true" />
          ALL INTELLIGENCE STREAMS USE FREE-TIER PUBLIC APIS AND SERVER-ONLY
          SYNTHESIS
        </span>
        <Link className="link text-sm" href="/countries">
          Browse country directory
        </Link>
      </div>
    </div>
  );
}
