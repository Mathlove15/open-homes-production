import { useState } from 'react';
import type { Property } from '../../../shared/types';

interface Props { property: Property; isFavorite: boolean; onToggleFavorite: (id: string) => void; }

export default function PropertyCard({ property, isFavorite, onToggleFavorite }: Props) {
  const address = `${property.address.street}, ${property.address.city}, ${property.address.state} ${property.address.zipCode}`;
  const [imgSrc, setImgSrc] = useState(property.imageUrl);

  return (
    <article className="property-card" aria-labelledby={`title-${property.id}`}>
      <div className="property-image-wrap">
        <img
          className="property-image"
          src={imgSrc}
          alt={property.imageAlt}
          onError={() => {
            setImgSrc(
              "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'%3E%3Crect fill='%23e2e8f0' width='800' height='450'/%3E%3Ctext fill='%23475569' font-family='sans-serif' font-size='24' x='50%25' y='50%25' text-anchor='middle' dominant-baseline='middle'%3EProperty Photo Unavailable%3C/text%3E%3C/svg%3E"
            );
          }}
          loading="lazy"
        />
        <span className="type-pill">{property.propertyType.replace('-', ' ')}</span>
        <button className={`favorite-button${isFavorite ? ' is-favorite' : ''}`} type="button" aria-pressed={isFavorite} aria-label={`${isFavorite ? 'Remove' : 'Add'} ${property.title} ${isFavorite ? 'from' : 'to'} favorites`} onClick={() => onToggleFavorite(property.id)}>
          <span aria-hidden="true">{isFavorite ? '♥' : '♡'}</span>
        </button>
      </div>
      <div className="property-details">
        <p className="property-price">${property.price.toLocaleString('en-US')}</p>
        <h3 id={`title-${property.id}`}>{property.title}</h3>
        <p className="property-address">{address}</p>
        <ul className="property-facts" aria-label="Property details">
          <li><strong>{property.bedrooms}</strong> beds</li><li><strong>{property.bathrooms}</strong> baths</li><li><strong>{property.squareFeet.toLocaleString('en-US')}</strong> sqft</li>
        </ul>
      </div>
    </article>
  );
}
