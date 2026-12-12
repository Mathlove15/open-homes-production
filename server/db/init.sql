CREATE TABLE IF NOT EXISTS properties (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  street VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(20) NOT NULL,
  zip_code VARCHAR(20) NOT NULL,
  price INT NOT NULL CHECK (price >= 0),
  bedrooms INT NOT NULL CHECK (bedrooms >= 0),
  bathrooms DECIMAL(3,1) NOT NULL CHECK (bathrooms >= 0),
  square_feet INT NOT NULL CHECK (square_feet > 0),
  image_url TEXT NOT NULL,
  image_alt TEXT NOT NULL,
  property_type VARCHAR(50) NOT NULL CHECK (property_type IN ('single-family', 'condo', 'townhouse'))
);

CREATE TABLE IF NOT EXISTS sponsors (
  id VARCHAR(64) PRIMARY KEY,
  business_name VARCHAR(255) NOT NULL,
  headline VARCHAR(255) NOT NULL,
  cta_text VARCHAR(100) NOT NULL,
  target_url TEXT NOT NULL,
  logo_url TEXT NOT NULL,
  logo_alt TEXT NOT NULL
);

INSERT INTO properties (id, title, street, city, state, zip_code, price, bedrooms, bathrooms, square_feet, image_url, image_alt, property_type) VALUES
('prop-101', 'Mid-Century Modern Villa', '1428 Elm Avenue', 'Pasadena', 'CA', '91104', 1250000, 3, 2.0, 2100, 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=85', 'Single-story modern home with a landscaped front yard', 'single-family'),
('prop-102', 'Downtown High-Rise Loft', '500 South Spring Street #8B', 'Los Angeles', 'CA', '90013', 780000, 2, 2.0, 1050, 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85', 'Bright contemporary apartment living room', 'condo'),
('prop-103', 'Craftsman Family Residence', '2214 Raymond Avenue', 'Long Beach', 'CA', '90806', 915000, 4, 3.0, 2450, 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=85', 'Two-story craftsman home with a covered porch', 'single-family'),
('prop-104', 'Garden Courtyard Townhome', '63 Olive Court', 'Burbank', 'CA', '91502', 699000, 3, 2.5, 1680, 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=85', 'Townhome with an open-plan interior and natural light', 'townhouse')
ON CONFLICT (id) DO NOTHING;

INSERT INTO sponsors (id, business_name, headline, cta_text, target_url, logo_url, logo_alt) VALUES
('spon-01', 'Pacific Coast Mortgage', 'Lock in a 30-year fixed rate under 5.8% this week only.', 'Check eligibility', 'https://example.com/rates', 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=160&q=80', 'Pacific Coast Mortgage logo')
ON CONFLICT (id) DO NOTHING;
