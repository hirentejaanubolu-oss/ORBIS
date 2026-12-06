import Link from "next/link";

interface FooterProps {
  variant?: "closing" | "compact";
}

export function Footer({ variant = "closing" }: FooterProps) {
  if (variant === "compact") {
    return (
      <footer className="footer orbis-page-footer" id="contact">
        <div className="wrap">
          <div className="grid">
            <div className="span-4 stack-4">
              <Link className="nav__logo" href="/">
                <span className="mark" data-mark="arc" aria-hidden="true" />
                Orbis
              </Link>
              <p className="t-small muted measure">
                Open-source geopolitical intelligence powered by REST Countries,
                World Bank Open Data, Wikipedia REST, and public RSS feeds.
              </p>
            </div>
            <div className="span-2 footer__col">
              <h3>Platform</h3>
              <ul>
                <li>
                  <Link href="/">Dashboard</Link>
                </li>
                <li>
                  <Link href="/countries">Countries</Link>
                </li>
              </ul>
            </div>
            <div className="span-2 footer__col">
              <h3>Streams</h3>
              <ul>
                <li>
                  <Link href="/news">News</Link>
                </li>
                <li>
                  <Link href="/compare">Compare</Link>
                </li>
              </ul>
            </div>
            <div className="span-2 footer__col">
              <h3>Analysis</h3>
              <ul>
                <li>
                  <Link href="/assistant">AI Analyst</Link>
                </li>
                <li>
                  <Link href="/#world-map">World Map</Link>
                </li>
              </ul>
            </div>
            <div className="span-2 footer__col">
              <h3>Open Data</h3>
              <ul>
                <li>
                  <a
                    href="https://restcountries.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    REST Countries
                  </a>
                </li>
                <li>
                  <a
                    href="https://data.worldbank.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    World Bank
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="footer__legal">
            <span>
              &copy; 2026 Orbis &middot; Factual headlines &amp; open public
              datasets only.
            </span>
            <span>
              Data via REST Countries, World Bank Open Data, Wikipedia REST,
              Natural Earth, and Public RSS Feeds
            </span>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="footer closing" id="contact" aria-labelledby="close-h">
      <div className="wrap">
        <div className="closing__cta close--word">
          <div className="section-head--split">
            <div>
              <h2 id="close-h">Query sovereign intelligence without noise</h2>
              <p className="t-lead">
                Grounded country profiles, World Bank series, and RSS headlines
                in one workspace.
              </p>
            </div>
            <Link className="btn btn--primary" href="/assistant">
              Open AI Analyst
              <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
                <path className="m-arrow__stem" d="M1 6h8" />
                <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
              </svg>
            </Link>
          </div>
          <p className="close__word" aria-hidden="true">
            Orbis
          </p>
        </div>

        <div className="closing__links">
          <div className="grid">
            <div className="span-4 stack-4">
              <Link className="nav__logo" href="/">
                <span className="mark" data-mark="arc" aria-hidden="true" />
                Orbis
              </Link>
              <p className="footer__lede">
                Open-data geopolitical terminal built on public APIs and
                server-side synthesis.
              </p>
            </div>
            <div className="span-2 footer__col">
              <h3>Platform</h3>
              <ul>
                <li>
                  <Link href="/">Dashboard</Link>
                </li>
                <li>
                  <Link href="/countries">Countries</Link>
                </li>
              </ul>
            </div>
            <div className="span-2 footer__col">
              <h3>Briefings</h3>
              <ul>
                <li>
                  <Link href="/news">News</Link>
                </li>
                <li>
                  <Link href="/compare">Compare</Link>
                </li>
              </ul>
            </div>
            <div className="span-2 footer__col">
              <h3>Analyst</h3>
              <ul>
                <li>
                  <Link href="/assistant">AI Analyst</Link>
                </li>
                <li>
                  <a href="#world-map">World Map</a>
                </li>
              </ul>
            </div>
            <div className="span-2 footer__col">
              <h3>Sources</h3>
              <ul>
                <li>
                  <a
                    href="https://restcountries.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    REST Countries
                  </a>
                </li>
                <li>
                  <a
                    href="https://data.worldbank.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    World Bank
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer__legal">
            <span>
              &copy; 2026 Orbis &middot; Headlines, dates, source links, and AI
              summaries only.
            </span>
            <span className="credits">
              Open data via REST Countries, World Bank Open Data, Wikipedia REST
              API, Natural Earth, and Public RSS Feeds
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
