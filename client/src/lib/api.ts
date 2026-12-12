import type { Property, PropertyFilters, Sponsor } from '../../../shared/types';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api';

export async function getProperties(filters: PropertyFilters, signal?: AbortSignal): Promise<Property[]> {
  const params = new URLSearchParams();
  if (filters.search.trim()) params.set('search', filters.search.trim());
  if (filters.minPrice) params.set('minPrice', filters.minPrice);
  if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
  if (filters.propertyType) params.set('propertyType', filters.propertyType);
  const response = await fetch(`${API_BASE}/properties?${params.toString()}`, { signal });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message ?? 'Could not load homes. Please try again.');
  }
  return response.json() as Promise<Property[]>;
}

export async function getSponsor(signal?: AbortSignal): Promise<Sponsor | null> {
  const response = await fetch(`${API_BASE}/sponsors`, { signal });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Sponsor information is temporarily unavailable.');
  return response.json() as Promise<Sponsor>;
}
