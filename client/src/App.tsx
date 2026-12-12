import { useEffect, useState } from 'react';
import type { Property, PropertyFilters, Sponsor } from '../../shared/types';
import { getProperties, getSponsor } from './lib/api';
import { useFavorites } from './hooks/useFavorites';
import SearchFilters from './components/SearchFilters';
import PropertyCard from './components/PropertyCard';
import SponsorBanner from './components/SponsorBanner';

const EMPTY_FILTERS: PropertyFilters = { search: '', minPrice: '', maxPrice: '', propertyType: '' };

export default function App() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [properties, setProperties] = useState<Property[]>([]);
  const [sponsor, setSponsor] = useState<Sponsor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showFavorites, setShowFavorites] = useState(false);
  const { favorites, toggle } = useFavorites();

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true); setError('');
      getProperties(filters, controller.signal)
        .then(setProperties)
        .catch((cause: unknown) => { if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Could not load homes.'); })
        .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [filters]);

  useEffect(() => {
    const controller = new AbortController();
    getSponsor(controller.signal).then(setSponsor).catch(() => setSponsor(null));
    return () => controller.abort();
  }, []);

  const visibleProperties = showFavorites ? properties.filter((property) => favorites.includes(property.id)) : properties;
  const status = loading ? 'Loading homes…' : error ? error : `Showing ${visibleProperties.length} ${visibleProperties.length === 1 ? 'home' : 'homes'}${showFavorites ? ' in your favorites' : ''}.`;
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to homes</a>
      <header className="site-header"><a className="brand" href="/" ><span className="brand-mark" aria-hidden="true">O</span><span>OpenDoor<span className="brand-light"> Homes</span></span></a><nav aria-label="Main navigation"><a href="#homes">Explore homes</a><button className="nav-favorites" type="button" aria-pressed={showFavorites} onClick={() => setShowFavorites((value) => !value)}>Saved homes <span className="favorite-count">{favorites.length}</span></button></nav></header>
      <main id="main-content">
        <section className="hero" aria-labelledby="hero-title"><p className="eyebrow">A place to call yours</p><h1 id="hero-title">Find a home that feels like <em>home.</em></h1><p className="hero-subtitle">Explore homes and condos across Southern California.</p></section>
        <section className="search-section" aria-label="Find your next home"><SearchFilters filters={filters} onChange={setFilters} onReset={() => setFilters(EMPTY_FILTERS)} /></section>
        <SponsorBanner sponsor={sponsor} />
        <section className="homes-section" id="homes" aria-labelledby="homes-heading">
          <div className="section-heading"><div><p className="eyebrow">The collection</p><h2 id="homes-heading">Homes for you</h2></div><button type="button" className={`saved-filter${showFavorites ? ' selected' : ''}`} aria-pressed={showFavorites} onClick={() => setShowFavorites((value) => !value)}>{showFavorites ? 'Show all homes' : `Saved homes (${favorites.length})`}</button></div>
          <p className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">{status}</p>
          {loading && <div className="message-panel" role="status">Loading homes…</div>}
          {!loading && error && <div className="message-panel error-panel" role="alert"><h3>We couldn’t load homes</h3><p>{error}</p><button className="button button-primary" onClick={() => setFilters({ ...filters })}>Retry Connection</button></div>}
          {!loading && !error && visibleProperties.length === 0 && <div className="message-panel"><span className="empty-icon" aria-hidden="true">⌂</span><h3>{showFavorites ? 'No saved homes yet' : 'No homes match those filters'}</h3><p>{showFavorites ? 'Save a home with the heart button and it will appear here.' : 'Try changing your search or clearing the filters.'}</p><button className="button button-secondary" onClick={() => { setFilters(EMPTY_FILTERS); setShowFavorites(false); }}>Clear search</button></div>}
          {!loading && !error && visibleProperties.length > 0 && <div className="property-grid">{visibleProperties.map((property) => <PropertyCard key={property.id} property={property} isFavorite={favorites.includes(property.id)} onToggleFavorite={toggle} />)}</div>}
        </section>
      </main>
      <footer className="site-footer"><span className="brand footer-brand"><span className="brand-mark" aria-hidden="true">O</span><span>OpenDoor<span className="brand-light"> Homes</span></span></span><p>Find your place in Southern California.</p><small>© 2026 OpenDoor Homes. Sample coursework project.</small></footer>
    </div>
  );
}
