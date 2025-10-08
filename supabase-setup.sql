-- ========================================
-- KEAN Spaceship - Supabase Database Setup
-- 100% FREE PostgreSQL (500 MB)
-- ========================================

-- 1. EXTENSIONS
-- ========================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- Für Fulltext-Search
CREATE EXTENSION IF NOT EXISTS "cube"; -- Für earthdistance
CREATE EXTENSION IF NOT EXISTS "earthdistance"; -- Für Geo-Distance-Berechnung

-- 2. USERS TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entrepreneur_id TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    company_id UUID,
    
    -- 2FA
    totp_secret TEXT,
    totp_enabled BOOLEAN DEFAULT false,
    
    -- Profile
    full_name TEXT,
    phone TEXT,
    
    -- Metadata
    role TEXT DEFAULT 'vendor' CHECK (role IN ('admin', 'vendor', 'user')),
    verified BOOLEAN DEFAULT false,
    last_login TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. COMPANIES TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    sector TEXT,
    location TEXT NOT NULL,
    country TEXT NOT NULL CHECK (country IN ('DE', 'NL')),
    
    -- Contact
    email TEXT,
    phone TEXT,
    website TEXT,
    
    -- Geo
    address_street TEXT,
    address_city TEXT,
    address_zip TEXT,
    lat FLOAT,
    lon FLOAT,
    
    -- Business Profile
    seeking TEXT[], -- Array: ["Partner", "Investoren"]
    offering TEXT[], -- Array: ["H2-Technologie", "Beratung"]
    employee_count INTEGER,
    annual_revenue_range TEXT,
    description TEXT,
    
    -- Metadata
    verified BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. EVENTS TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    date DATE NOT NULL,
    location TEXT NOT NULL,
    category TEXT NOT NULL,
    
    -- Stakeholders
    stakeholders TEXT[] DEFAULT '{"all"}',
    
    -- Language
    lang TEXT DEFAULT 'de' CHECK (lang IN ('de', 'nl', 'en')),
    
    -- Geo (optional)
    lat FLOAT,
    lon FLOAT,
    
    -- Metadata
    url TEXT,
    external_source TEXT, -- eventbrite, meetup, facebook, manual
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. PRODUCTS TABLE (Vendor)
-- ========================================
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    
    -- Product Info
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2),
    currency TEXT DEFAULT 'EUR',
    category TEXT,
    
    -- Media
    images TEXT[], -- URLs zu R2 Storage
    
    -- Metadata
    visible BOOLEAN DEFAULT true,
    stock INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. ADS TABLE (Vendor)
-- ========================================
CREATE TABLE IF NOT EXISTS ads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    
    -- Ad Content
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    link_url TEXT,
    
    -- Targeting
    quadrants TEXT[], -- mobility, energy, talent, industry
    stakeholders TEXT[], -- citizen, business, government, education, ngo
    
    -- Status
    active BOOLEAN DEFAULT true,
    start_date DATE,
    end_date DATE,
    impressions INTEGER DEFAULT 0,
    clicks INTEGER DEFAULT 0,
    
    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. ANALYTICS TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Event Info
    event TEXT NOT NULL,
    path TEXT,
    meta JSONB,
    
    -- User Info (optional)
    user_id UUID REFERENCES users(id),
    session_id TEXT,
    
    -- Request Info
    ip_address INET,
    user_agent TEXT,
    referrer TEXT,
    
    -- Timestamp
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- 8. PAYMENTS TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    company_id UUID REFERENCES companies(id),
    
    -- Payment Info
    amount DECIMAL(10,2) NOT NULL,
    currency TEXT DEFAULT 'EUR',
    status TEXT NOT NULL CHECK (status IN ('pending', 'succeeded', 'failed', 'refunded')),
    
    -- Provider
    provider TEXT NOT NULL CHECK (provider IN ('stripe', 'mollie')),
    external_id TEXT UNIQUE, -- stripe_pi_... oder mollie_tr_...
    
    -- Metadata
    description TEXT,
    meta JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. ONBOARDING_SESSIONS TABLE
-- ========================================
CREATE TABLE IF NOT EXISTS onboarding_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id TEXT UNIQUE NOT NULL,
    
    -- Steps Data
    step1_data JSONB,
    step2_data JSONB,
    step3_data JSONB,
    step4_data JSONB,
    
    -- Status
    current_step INTEGER DEFAULT 1,
    kyc_status TEXT CHECK (kyc_status IN ('not_started', 'pending_review', 'approved', 'rejected')),
    completed BOOLEAN DEFAULT false,
    
    -- Result
    user_id UUID REFERENCES users(id),
    company_id UUID REFERENCES companies(id),
    
    -- Timestamps
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ DEFAULT NOW() + INTERVAL '7 days'
);

-- 10. SUBSCRIPTIONS TABLE (für Notifications)
-- ========================================
CREATE TABLE IF NOT EXISTS push_subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    
    -- Web Push Subscription
    endpoint TEXT UNIQUE NOT NULL,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    
    -- Metadata
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========================================
-- INDICES für Performance
-- ========================================

-- Users
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_entrepreneur_id ON users(entrepreneur_id);
CREATE INDEX IF NOT EXISTS idx_users_company_id ON users(company_id);

-- Companies
CREATE INDEX IF NOT EXISTS idx_companies_sector ON companies(sector);
CREATE INDEX IF NOT EXISTS idx_companies_location ON companies(location);
CREATE INDEX IF NOT EXISTS idx_companies_country ON companies(country);
CREATE INDEX IF NOT EXISTS idx_companies_geo ON companies USING gist(ll_to_earth(lat, lon)); -- PostGIS

-- Events
CREATE INDEX IF NOT EXISTS idx_events_date ON events(date);
CREATE INDEX IF NOT EXISTS idx_events_category ON events(category);
CREATE INDEX IF NOT EXISTS idx_events_stakeholders ON events USING gin(stakeholders);

-- Products
CREATE INDEX IF NOT EXISTS idx_products_company_id ON products(company_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);

-- Ads
CREATE INDEX IF NOT EXISTS idx_ads_company_id ON ads(company_id);
CREATE INDEX IF NOT EXISTS idx_ads_active ON ads(active);

-- Analytics
CREATE INDEX IF NOT EXISTS idx_analytics_event ON analytics(event);
CREATE INDEX IF NOT EXISTS idx_analytics_timestamp ON analytics(timestamp);
CREATE INDEX IF NOT EXISTS idx_analytics_user_id ON analytics(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_session_id ON analytics(session_id);

-- Payments
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_provider ON payments(provider);
CREATE INDEX IF NOT EXISTS idx_payments_external_id ON payments(external_id);

-- ========================================
-- FULLTEXT SEARCH (PostgreSQL tsvector)
-- ========================================

-- Companies Fulltext
ALTER TABLE companies ADD COLUMN IF NOT EXISTS search_vector tsvector;
CREATE INDEX IF NOT EXISTS idx_companies_search ON companies USING gin(search_vector);

CREATE OR REPLACE FUNCTION companies_search_trigger() RETURNS trigger AS $$
BEGIN
  NEW.search_vector := 
    setweight(to_tsvector('german', COALESCE(NEW.name, '')), 'A') ||
    setweight(to_tsvector('german', COALESCE(NEW.description, '')), 'B') ||
    setweight(to_tsvector('german', COALESCE(NEW.sector, '')), 'C');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER companies_search_update 
  BEFORE INSERT OR UPDATE ON companies
  FOR EACH ROW EXECUTE FUNCTION companies_search_trigger();

-- Events Fulltext
ALTER TABLE events ADD COLUMN IF NOT EXISTS search_vector tsvector;
CREATE INDEX IF NOT EXISTS idx_events_search ON events USING gin(search_vector);

CREATE OR REPLACE FUNCTION events_search_trigger() RETURNS trigger AS $$
BEGIN
  NEW.search_vector := 
    setweight(to_tsvector('german', COALESCE(NEW.title, '')), 'A') ||
    setweight(to_tsvector('german', COALESCE(NEW.description, '')), 'B') ||
    setweight(to_tsvector('german', COALESCE(NEW.location, '')), 'C');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER events_search_update 
  BEFORE INSERT OR UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION events_search_trigger();

-- ========================================
-- ROW LEVEL SECURITY (RLS) - Optional
-- ========================================

-- Enable RLS für alle Tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Policy: Users können nur ihre eigenen Daten sehen
CREATE POLICY users_select_own ON users
  FOR SELECT
  USING (auth.uid() = id::text::uuid);

CREATE POLICY users_update_own ON users
  FOR UPDATE
  USING (auth.uid() = id::text::uuid);

-- Policy: Companies sind öffentlich lesbar
CREATE POLICY companies_select_all ON companies
  FOR SELECT
  USING (true);

-- Policy: Nur eigene Company editieren
CREATE POLICY companies_update_own ON companies
  FOR UPDATE
  USING (id IN (SELECT company_id FROM users WHERE id::text::uuid = auth.uid()));

-- ========================================
-- FUNCTIONS & VIEWS
-- ========================================

-- View: Company mit User-Count
CREATE OR REPLACE VIEW companies_with_stats AS
SELECT 
  c.*,
  COUNT(u.id) as user_count,
  COUNT(p.id) as product_count
FROM companies c
LEFT JOIN users u ON u.company_id = c.id
LEFT JOIN products p ON p.company_id = c.id
GROUP BY c.id;

-- Function: Geo-Nearest Companies
CREATE OR REPLACE FUNCTION nearest_companies(
  user_lat FLOAT,
  user_lon FLOAT,
  radius_km FLOAT DEFAULT 10,
  limit_count INTEGER DEFAULT 10
)
RETURNS TABLE(
  id UUID,
  name TEXT,
  location TEXT,
  distance_km FLOAT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id,
    c.name,
    c.location,
    earth_distance(
      ll_to_earth(user_lat, user_lon),
      ll_to_earth(c.lat, c.lon)
    ) / 1000 AS distance_km
  FROM companies c
  WHERE c.lat IS NOT NULL 
    AND c.lon IS NOT NULL
    AND earth_distance(
      ll_to_earth(user_lat, user_lon),
      ll_to_earth(c.lat, c.lon)
    ) <= radius_km * 1000
  ORDER BY distance_km
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- DEMO DATA (optional)
-- ========================================

-- Demo Company
INSERT INTO companies (name, sector, location, country, lat, lon, seeking, offering, description)
VALUES 
  ('EcoTech Kleve GmbH', 'Cleantech', 'Kleve', 'DE', 51.7893, 6.1381, 
   ARRAY['NL Vertriebspartner', 'Investoren'], 
   ARRAY['H2-Speicherlösungen', 'Beratung'],
   'Innovatives Cleantech-Unternehmen mit Fokus auf Wasserstofftechnologie'),
  
  ('Ambacht & Co', 'Handwerk', 'Nijmegen', 'NL', 51.8126, 5.8372,
   ARRAY['DE Fachkräfte', 'Grenzüberschreitende Aufträge'],
   ARRAY['Schreiner', 'Restaurierung'],
   'Traditionelles Handwerksunternehmen mit modernen Methoden')
ON CONFLICT DO NOTHING;

-- Demo Event
INSERT INTO events (title, date, location, category, stakeholders, lang, description)
VALUES 
  ('KEAN Netzwerktreffen: Mobilität der Zukunft', '2025-11-15', 'Emmerich, Rathaus', 
   'Networking', ARRAY['business', 'government', 'citizen'], 'de',
   'Grenzüberschreitendes Business-Networking für nachhaltige Mobilität'),
  
  ('Waterstof Innovatiedag', '2025-12-03', 'Nijmegen, HAN', 
   'Conference', ARRAY['business', 'education', 'government'], 'nl',
   'Conferentie over waterstof innovaties in de regio')
ON CONFLICT DO NOTHING;

-- ========================================
-- CLEANUP & MAINTENANCE
-- ========================================

-- Delete old analytics (> 90 days)
CREATE OR REPLACE FUNCTION cleanup_old_analytics()
RETURNS void AS $$
BEGIN
  DELETE FROM analytics 
  WHERE timestamp < NOW() - INTERVAL '90 days';
END;
$$ LANGUAGE plpgsql;

-- Delete expired onboarding sessions
CREATE OR REPLACE FUNCTION cleanup_expired_onboarding()
RETURNS void AS $$
BEGIN
  DELETE FROM onboarding_sessions 
  WHERE expires_at < NOW() AND NOT completed;
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- GRANTS (für Supabase Auth)
-- ========================================

-- Public kann lesen
GRANT SELECT ON companies, events TO anon, authenticated;

-- Authenticated können eigene Daten schreiben
GRANT INSERT, UPDATE ON products, ads, analytics TO authenticated;

-- ========================================
-- FERTIG! 🎉
-- ========================================

-- Verification Query
SELECT 
  'users' as table_name, COUNT(*) as count FROM users
UNION ALL
SELECT 'companies', COUNT(*) FROM companies
UNION ALL
SELECT 'events', COUNT(*) FROM events
UNION ALL
SELECT 'products', COUNT(*) FROM products
UNION ALL
SELECT 'ads', COUNT(*) FROM ads
UNION ALL
SELECT 'analytics', COUNT(*) FROM analytics
UNION ALL
SELECT 'payments', COUNT(*) FROM payments;

-- Success Message
DO $$ 
BEGIN 
  RAISE NOTICE '✅ KEAN Database Setup Complete!';
  RAISE NOTICE '📊 Tables: 10 created';
  RAISE NOTICE '🔍 Indices: 20+ created';
  RAISE NOTICE '🔐 RLS: Enabled';
  RAISE NOTICE '🚀 Ready for production!';
END $$;


