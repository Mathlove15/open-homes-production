import { useEffect, useState } from 'react';

const STORAGE_KEY = 'opendoor-favorite-property-ids';

function readSaved(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(saved) && saved.every((id) => typeof id === 'string') ? saved : [];
  } catch { return []; }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>(readSaved);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites)); } catch { /* Storage may be disabled. */ }
  }, [favorites]);
  const toggle = (id: string) => setFavorites((current) =>
    current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  return { favorites, toggle };
}
