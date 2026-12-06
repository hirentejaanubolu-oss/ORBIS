import { fetchAllCountries } from "@/lib/api/countries";
import { CountryDirectory } from "@/components/CountryDirectory";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function CountriesPage() {
  const { countries, error } = await fetchAllCountries();

  return (
    <>
      <main id="top" className="orbis-page">
        <div className="wrap space-y-8">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <p className="font-mono text-xs text-[#5ab9fc]">
              SOVEREIGN DIRECTORY
            </p>
            <h1>Countries and territories</h1>
            <p className="t-lead">
              Browse sovereign states and territories indexed live from the REST
              Countries v3.1 API. Select any profile to open its World Bank,
              Wikipedia, and RSS briefing dossier.
            </p>
          </div>

          <CountryDirectory countries={countries} initialError={error} />
        </div>
      </main>
      <Footer variant="compact" />
    </>
  );
}
