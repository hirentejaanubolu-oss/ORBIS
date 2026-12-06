import Link from "next/link";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <main id="top" className="orbis-page">
        <div className="wrap space-y-6">
          <div className="card space-y-4">
            <p className="font-mono text-xs text-[#5ab9fc]">404 // ROUTE NOT FOUND</p>
            <h1>This dossier or page does not exist</h1>
            <p className="text-sm text-[#8891a1]">
              The requested path could not be matched in Orbis. Return to the
              dashboard or browse all indexed countries.
            </p>
            <div className="btn-row">
              <Link className="btn btn--primary" href="/">
                Back to Dashboard
              </Link>
              <Link className="btn btn--secondary" href="/countries">
                Browse Countries
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer variant="compact" />
    </>
  );
}
