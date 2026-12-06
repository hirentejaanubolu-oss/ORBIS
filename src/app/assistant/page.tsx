import { fetchAllCountries } from "@/lib/api/countries";
import { isGeminiConfigured } from "@/lib/api/gemini";
import { AssistantWorkspace } from "@/components/AssistantWorkspace";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function AssistantPage({
  searchParams,
}: {
  searchParams: Promise<{ country?: string }>;
}) {
  const [{ countries }, geminiConfigured, params] = await Promise.all([
    fetchAllCountries(),
    Promise.resolve(isGeminiConfigured()),
    searchParams,
  ]);

  return (
    <>
      <main id="top" className="orbis-page">
        <div className="wrap space-y-8">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <p className="font-mono text-xs text-[#5ab9fc]">
              GEMINI SERVER-SIDE ANALYST
            </p>
            <h1>AI geopolitical analyst</h1>
            <p className="t-lead">
              Generate grounded geopolitical briefings via server-side Gemini
              Route Handlers anchored in REST Countries, World Bank, and public
              RSS datasets.
            </p>
          </div>

          <AssistantWorkspace
            countries={countries}
            geminiConfigured={geminiConfigured}
            defaultCountry={params.country?.toUpperCase() || ""}
          />
        </div>
      </main>
      <Footer variant="compact" />
    </>
  );
}
