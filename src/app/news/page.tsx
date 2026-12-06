import { fetchGlobalHeadlines } from "@/lib/api/rss";
import { isGeminiConfigured } from "@/lib/api/gemini";
import { NewsFeedExplorer } from "@/components/NewsFeedExplorer";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const [status, geminiConfigured] = await Promise.all([
    fetchGlobalHeadlines({ limit: 36 }),
    Promise.resolve(isGeminiConfigured()),
  ]);

  return (
    <>
      <main id="top" className="orbis-page">
        <div className="wrap space-y-8">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <p className="font-mono text-xs text-[#5ab9fc]">
              PUBLIC RSS HEADLINE INDEX
            </p>
            <h1>Global news briefings</h1>
            <p className="t-lead">
              Live headlines, publication timestamps, and direct links from
              public RSS feeds. Full copyrighted articles are never copied or
              stored.
            </p>
          </div>

          <NewsFeedExplorer
            initialStatus={status}
            geminiConfigured={geminiConfigured}
          />
        </div>
      </main>
      <Footer variant="compact" />
    </>
  );
}
