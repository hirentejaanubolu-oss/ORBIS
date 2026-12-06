import { fetchAllCountries } from "@/lib/api/countries";
import { CompareWorkspace } from "@/components/CompareWorkspace";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string; b?: string }>;
}) {
  const [{ countries }, params] = await Promise.all([
    fetchAllCountries(),
    searchParams,
  ]);

  const defaultA = params.a?.toUpperCase() || "USA";
  const defaultB = params.b?.toUpperCase() || "DEU";

  return (
    <>
      <main id="top" className="orbis-page">
        <div className="wrap space-y-8">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <p className="font-mono text-xs text-[#5ab9fc]">
              BILATERAL COMPARISON
            </p>
            <h1>Compare sovereign indicators</h1>
            <p className="t-lead">
              Evaluate demographic, geographic, and World Bank macroeconomic
              indicators side by side across any two territories.
            </p>
          </div>

          <CompareWorkspace
            countries={countries}
            defaultA={defaultA}
            defaultB={defaultB}
          />
        </div>
      </main>
      <Footer variant="compact" />
    </>
  );
}
