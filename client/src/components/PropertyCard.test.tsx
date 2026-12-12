import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import PropertyCard from './PropertyCard';
import type { Property } from '../../../shared/types';

const property: Property = {
  id: 'p-1', title: 'Garden House', address: { street: '1 Oak St', city: 'Pasadena', state: 'CA', zipCode: '91104' },
  price: 650000, bedrooms: 3, bathrooms: 2, squareFeet: 1800, imageUrl: '/home.jpg', imageAlt: 'A home', propertyType: 'single-family',
};

describe('PropertyCard', () => {
  it('shows listing details with an accessible favorite control', () => {
    render(<PropertyCard property={property} isFavorite={false} onToggleFavorite={() => undefined} />);
    expect(screen.getByRole('article', { name: 'Garden House' })).toBeInTheDocument();
    expect(screen.getByText('$650,000')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add Garden House to favorites' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('calls the favorite handler when activated', () => {
    const onToggle = vi.fn();
    render(<PropertyCard property={property} isFavorite={false} onToggleFavorite={onToggle} />);
    fireEvent.click(screen.getByRole('button', { name: 'Add Garden House to favorites' }));
    expect(onToggle).toHaveBeenCalledWith('p-1');
  });
});
