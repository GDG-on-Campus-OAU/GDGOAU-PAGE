import "../sponsors.css";
import datacampDonates from "../assets/sponsors/datacamp-donates-dark.png";
import novac from "../assets/sponsors/novac-dark.png";

/* Add future dark-surface sponsor logos to this list. Optional `href` turns an item into a link. */
const SPONSORS = [
  {
    id: "datacamp-donates",
    name: "DataCamp Donates",
    logo: datacampDonates,
    width: 1630,
    height: 450,
    logoClass: "sp-logo--datacamp",
  },
  {
    id: "novac",
    name: "Novac",
    logo: novac,
    width: 457,
    height: 80,
    logoClass: "sp-logo--novac",
  },
];

export default function Sponsors() {
  return (
    <div className="sp-band" role="region" aria-labelledby="sponsors-title">
      <div className="sp-band-inner">
        <p id="sponsors-title" className="sp-label">Our Sponsors</p>

        <ul className="sp-list">
          {SPONSORS.map((sponsor) => {
            const img = (
              <img
                className={`sp-logo${sponsor.logoClass ? ` ${sponsor.logoClass}` : ""}`}
                src={sponsor.logo}
                alt={sponsor.name}
                width={sponsor.width}
                height={sponsor.height}
                decoding="async"
              />
            );

            return (
              <li key={sponsor.id} className="sp-item">
                {sponsor.href ? (
                  <a
                    className="sp-trigger"
                    href={sponsor.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={sponsor.name}
                  >
                    {img}
                  </a>
                ) : (
                  <span className="sp-trigger" tabIndex={0}>
                    {img}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
