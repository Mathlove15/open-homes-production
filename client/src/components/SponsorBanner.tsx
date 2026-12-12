import type { Sponsor } from '../../../shared/types';

export default function SponsorBanner({ sponsor }: { sponsor: Sponsor | null }) {
  if (!sponsor) return null;
  return (
    <aside className="sponsor-banner" aria-label="Sponsored offer">
      <img src={sponsor.logoUrl} alt={sponsor.logoAlt} className="sponsor-logo" />
      <div className="sponsor-copy"><span className="sponsored-label">Sponsored</span><h2>{sponsor.businessName}</h2><p>{sponsor.headline}</p></div>
      <a className="button sponsor-cta" href={sponsor.targetUrl} target="_blank" rel="noreferrer">{sponsor.ctaText}<span className="visually-hidden"> (opens in a new tab)</span></a>
    </aside>
  );
}
