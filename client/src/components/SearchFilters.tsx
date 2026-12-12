import type { PropertyFilters } from '../../../shared/types';

interface Props { filters: PropertyFilters; onChange: (filters: PropertyFilters) => void; onReset: () => void; }

export default function SearchFilters({ filters, onChange, onReset }: Props) {
  const update = (key: keyof PropertyFilters, value: string) => onChange({ ...filters, [key]: value });
  return (
    <form className="filter-panel" aria-label="Search homes" onSubmit={(event) => { event.preventDefault(); onChange({ ...filters }); }}>
      <div className="field search-field">
        <label htmlFor="search">City, ZIP code, or keyword</label>
        <input id="search" type="search" value={filters.search} onChange={(event) => update('search', event.target.value)} placeholder="Try Pasadena or 91104" autoComplete="off" />
      </div>
      <div className="field">
        <label htmlFor="min-price">Minimum price</label>
        <select id="min-price" value={filters.minPrice} onChange={(event) => update('minPrice', event.target.value)}>
          <option value="">No minimum</option><option value="500000">$500,000</option><option value="750000">$750,000</option><option value="1000000">$1,000,000</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="max-price">Maximum price</label>
        <select id="max-price" value={filters.maxPrice} onChange={(event) => update('maxPrice', event.target.value)}>
          <option value="">No maximum</option><option value="750000">$750,000</option><option value="1000000">$1,000,000</option><option value="1500000">$1,500,000</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="property-type">Property type</label>
        <select id="property-type" value={filters.propertyType} onChange={(event) => update('propertyType', event.target.value)}>
          <option value="">All homes</option><option value="single-family">Single-family</option><option value="condo">Condo</option><option value="townhouse">Townhouse</option>
        </select>
      </div>
      <button className="button" type="submit">Apply filters</button>
      <button className="button button-secondary reset-button" type="button" onClick={onReset}>Clear filters</button>
    </form>
  );
}
