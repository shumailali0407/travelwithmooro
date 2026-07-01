-- ============================================================
-- TRAVEL WITH MOORO — Full Database Schema
-- Run this in your Supabase SQL editor
-- ============================================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================
-- ENUMS
-- ============================================================
CREATE TYPE user_role AS ENUM ('user', 'admin');
CREATE TYPE trip_difficulty AS ENUM ('easy', 'moderate', 'challenging', 'extreme');
CREATE TYPE trip_status AS ENUM ('draft', 'published', 'archived');
CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'partial_paid', 'fully_paid', 'cancelled');
CREATE TYPE payment_type AS ENUM ('full', 'partial');
CREATE TYPE payment_method AS ENUM ('easypaisa', 'jazzcash');
CREATE TYPE payment_status AS ENUM ('pending', 'verified', 'rejected');
CREATE TYPE blog_status AS ENUM ('draft', 'published', 'archived');
CREATE TYPE notification_type AS ENUM ('booking', 'payment', 'trip', 'system', 'announcement');

-- ============================================================
-- PROFILES (extends Supabase auth.users)
-- ============================================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  role user_role NOT NULL DEFAULT 'user',
  is_blocked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- SECURITY DEFINER bypasses RLS when called, preventing infinite recursion
-- when admin policies on OTHER tables query profiles to check role.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

CREATE POLICY "profiles_select_own"  ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_update_own"  ON profiles FOR UPDATE USING (auth.uid() = id);
-- Admin can see & manage all profiles — uses is_admin() to avoid recursion
CREATE POLICY "profiles_select_admin" ON profiles FOR SELECT USING (is_admin());
CREATE POLICY "profiles_admin_all"    ON profiles FOR ALL    USING (is_admin());

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- DESTINATIONS
-- ============================================================
CREATE TABLE destinations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  cover_image TEXT,
  region TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE destinations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "destinations_public_read" ON destinations FOR SELECT USING (TRUE);
CREATE POLICY "destinations_admin_all" ON destinations FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);

-- ============================================================
-- TRIPS
-- ============================================================
CREATE TABLE trips (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  destination_id UUID REFERENCES destinations(id) ON DELETE SET NULL,
  short_description TEXT NOT NULL,
  full_description TEXT,
  price NUMERIC(10,2) NOT NULL,
  discounted_price NUMERIC(10,2),
  duration_days INTEGER NOT NULL,
  seats_total INTEGER NOT NULL DEFAULT 20,
  seats_available INTEGER NOT NULL DEFAULT 20,
  departure_date DATE,
  return_date DATE,
  payment_deadline DATE,
  trip_type TEXT, -- e.g. trekking, cultural, adventure, family
  difficulty trip_difficulty NOT NULL DEFAULT 'moderate',
  images TEXT[] DEFAULT '{}',
  cover_image TEXT,
  itinerary JSONB DEFAULT '[]',      -- [{day, title, description, accommodation}]
  inclusions TEXT[] DEFAULT '{}',
  exclusions TEXT[] DEFAULT '{}',
  faqs JSONB DEFAULT '[]',           -- [{question, answer}]
  map_embed_url TEXT,
  map_lat NUMERIC,
  map_lng NUMERIC,
  packing_checklist TEXT[] DEFAULT '{}',
  weather_info TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_trending BOOLEAN NOT NULL DEFAULT FALSE,
  status trip_status NOT NULL DEFAULT 'draft',
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX trips_slug_idx ON trips(slug);
CREATE INDEX trips_status_idx ON trips(status);
CREATE INDEX trips_featured_idx ON trips(is_featured);
CREATE INDEX trips_departure_idx ON trips(departure_date);

ALTER TABLE trips ENABLE ROW LEVEL SECURITY;
CREATE POLICY "trips_public_read" ON trips FOR SELECT USING (status = 'published' OR
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);
CREATE POLICY "trips_admin_all" ON trips FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);

-- ============================================================
-- BOOKINGS
-- ============================================================
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_ref TEXT NOT NULL UNIQUE DEFAULT 'TWM-' || UPPER(SUBSTR(MD5(RANDOM()::TEXT), 1, 8)),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  seats INTEGER NOT NULL DEFAULT 1,
  travelers JSONB NOT NULL DEFAULT '[]',  -- [{name, cnic, phone, emergency_contact}]
  total_amount NUMERIC(10,2) NOT NULL,
  paid_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  remaining_amount NUMERIC(10,2) GENERATED ALWAYS AS (total_amount - paid_amount) STORED,
  payment_type payment_type NOT NULL DEFAULT 'full',
  payment_due_date DATE,
  status booking_status NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX bookings_user_idx ON bookings(user_id);
CREATE INDEX bookings_trip_idx ON bookings(trip_id);
CREATE INDEX bookings_status_idx ON bookings(status);
CREATE INDEX bookings_ref_idx ON bookings(booking_ref);

ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bookings_own_user" ON bookings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "bookings_insert_auth" ON bookings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "bookings_admin_all" ON bookings FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);

-- Auto-update seats when booking confirmed
CREATE OR REPLACE FUNCTION update_trip_seats()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.status = 'confirmed' AND OLD.status = 'pending' THEN
    UPDATE trips SET seats_available = seats_available - NEW.seats WHERE id = NEW.trip_id;
  ELSIF NEW.status = 'cancelled' AND OLD.status IN ('confirmed', 'partial_paid', 'fully_paid') THEN
    UPDATE trips SET seats_available = seats_available + NEW.seats WHERE id = NEW.trip_id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_booking_status_change
  AFTER UPDATE OF status ON bookings
  FOR EACH ROW EXECUTE FUNCTION update_trip_seats();

-- ============================================================
-- PAYMENTS
-- ============================================================
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id),
  amount NUMERIC(10,2) NOT NULL,
  payment_method payment_method NOT NULL,
  transaction_id TEXT,
  screenshot_url TEXT,
  status payment_status NOT NULL DEFAULT 'pending',
  verified_by UUID REFERENCES profiles(id),
  verified_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX payments_booking_idx ON payments(booking_id);
CREATE INDEX payments_user_idx ON payments(user_id);
CREATE INDEX payments_status_idx ON payments(status);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "payments_own_user" ON payments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "payments_insert_auth" ON payments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "payments_admin_all" ON payments FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);

-- ============================================================
-- REVIEWS
-- ============================================================
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  booking_id UUID REFERENCES bookings(id),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title TEXT,
  content TEXT NOT NULL,
  images TEXT[] DEFAULT '{}',
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX reviews_trip_idx ON reviews(trip_id);
CREATE INDEX reviews_approved_idx ON reviews(is_approved);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reviews_public_approved" ON reviews FOR SELECT USING (is_approved = TRUE);
CREATE POLICY "reviews_own_user" ON reviews FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "reviews_insert_auth" ON reviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "reviews_admin_all" ON reviews FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);

-- ============================================================
-- BLOG CATEGORIES
-- ============================================================
CREATE TABLE blog_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE blog_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "blog_categories_public" ON blog_categories FOR SELECT USING (TRUE);
CREATE POLICY "blog_categories_admin" ON blog_categories FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);

-- ============================================================
-- BLOGS
-- ============================================================
CREATE TABLE blogs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT,
  content TEXT NOT NULL,
  cover_image TEXT,
  category_id UUID REFERENCES blog_categories(id),
  tags TEXT[] DEFAULT '{}',
  author_id UUID REFERENCES profiles(id),
  status blog_status NOT NULL DEFAULT 'draft',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  seo_title TEXT,
  seo_description TEXT,
  reading_time INTEGER, -- in minutes
  views INTEGER NOT NULL DEFAULT 0,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX blogs_slug_idx ON blogs(slug);
CREATE INDEX blogs_status_idx ON blogs(status);
CREATE INDEX blogs_featured_idx ON blogs(is_featured);

ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "blogs_public_published" ON blogs FOR SELECT USING (status = 'published');
CREATE POLICY "blogs_admin_all" ON blogs FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);

-- ============================================================
-- GALLERIES
-- ============================================================
CREATE TABLE galleries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  destination_id UUID REFERENCES destinations(id),
  trip_id UUID REFERENCES trips(id),
  cover_image TEXT,
  images JSONB DEFAULT '[]',  -- [{url, caption, width, height}]
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE galleries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "galleries_public" ON galleries FOR SELECT USING (TRUE);
CREATE POLICY "galleries_admin_all" ON galleries FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);

-- ============================================================
-- TESTIMONIALS (featured homepage testimonials)
-- ============================================================
CREATE TABLE testimonials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id),
  name TEXT NOT NULL,
  avatar TEXT,
  designation TEXT,
  content TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  trip_name TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "testimonials_public" ON testimonials FOR SELECT USING (TRUE);
CREATE POLICY "testimonials_admin_all" ON testimonials FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);

-- ============================================================
-- FAQS (global)
-- ============================================================
CREATE TABLE faqs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT DEFAULT 'general',
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "faqs_public" ON faqs FOR SELECT USING (is_active = TRUE);
CREATE POLICY "faqs_admin_all" ON faqs FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  type notification_type NOT NULL DEFAULT 'system',
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX notifications_user_idx ON notifications(user_id);
CREATE INDEX notifications_read_idx ON notifications(is_read);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "notifications_own" ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "notifications_update_own" ON notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "notifications_admin_all" ON notifications FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);

-- ============================================================
-- COUPONS
-- ============================================================
CREATE TABLE coupons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value NUMERIC(10,2) NOT NULL,
  min_amount NUMERIC(10,2) DEFAULT 0,
  max_uses INTEGER,
  uses_count INTEGER NOT NULL DEFAULT 0,
  valid_from TIMESTAMPTZ,
  valid_until TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "coupons_admin_all" ON coupons FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);

-- ============================================================
-- FAVORITES / WISHLIST
-- ============================================================
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  trip_id UUID NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, trip_id)
);

ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "favorites_own" ON favorites FOR ALL USING (auth.uid() = user_id);

-- ============================================================
-- NEWSLETTER SUBSCRIPTIONS
-- ============================================================
CREATE TABLE newsletter_subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  subscribed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE newsletter_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "newsletter_public_insert" ON newsletter_subscriptions FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "newsletter_admin_all" ON newsletter_subscriptions FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = 'admin')
);

-- ============================================================
-- UPDATED_AT TRIGGERS
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$;

CREATE TRIGGER trips_updated_at BEFORE UPDATE ON trips FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER bookings_updated_at BEFORE UPDATE ON bookings FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER blogs_updated_at BEFORE UPDATE ON blogs FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- ACCOUNT SELF-DELETION
-- ============================================================
-- Allows a logged-in user to delete their own auth.users record.
-- SECURITY DEFINER runs as postgres (owner), which has permission
-- to DELETE from auth.users. The profiles row is removed automatically
-- via the ON DELETE CASCADE FK constraint.
CREATE OR REPLACE FUNCTION public.delete_own_account()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM auth.users WHERE id = auth.uid();
END;
$$;

-- ============================================================
-- SEED DATA
-- ============================================================

-- Destinations
INSERT INTO destinations (name, slug, description, region, is_featured) VALUES
('Hunza Valley', 'hunza-valley', 'The crown jewel of Pakistan, surrounded by three great mountain ranges.', 'Gilgit-Baltistan', TRUE),
('Skardu', 'skardu', 'Gateway to K2 and the world''s highest peaks.', 'Gilgit-Baltistan', TRUE),
('Fairy Meadows', 'fairy-meadows', 'A magical alpine meadow at the base of Nanga Parbat.', 'Gilgit-Baltistan', TRUE),
('Swat Valley', 'swat-valley', 'The Switzerland of Pakistan with lush green valleys.', 'Khyber Pakhtunkhwa', TRUE),
('Naran Kaghan', 'naran-kaghan', 'Famous for Lake Saif ul Malook and breathtaking landscapes.', 'Khyber Pakhtunkhwa', TRUE),
('Deosai Plains', 'deosai-plains', 'One of the highest plateaus in the world, a Himalayan brown bear habitat.', 'Gilgit-Baltistan', FALSE),
('Kashmir', 'kashmir', 'Heaven on earth with Dal Lake and Mughal gardens.', 'Azad Kashmir', TRUE),
('Gilgit', 'gilgit', 'The hub of the Karakoram, gateway to adventure.', 'Gilgit-Baltistan', FALSE);

-- FAQs
INSERT INTO faqs (question, answer, category, sort_order) VALUES
('What is included in the tour price?', 'Our tour price includes accommodation, transportation, guide fees, and selected meals as specified in each trip itinerary.', 'general', 1),
('Can I pay in installments?', 'Yes! We offer a 50% advance payment option. The remaining balance is due one week before the trip departure date.', 'payment', 2),
('What payment methods do you accept?', 'We accept Easypaisa and JazzCash. After payment, upload your screenshot on the booking page for verification.', 'payment', 3),
('What is the cancellation policy?', 'Cancellations made 14+ days before departure receive a full refund. 7-14 days: 50% refund. Less than 7 days: no refund.', 'booking', 4),
('Is travel insurance included?', 'Travel insurance is not included but strongly recommended for adventure trips. We can recommend reputable providers.', 'general', 5),
('What fitness level is required?', 'Each trip has a difficulty rating from Easy to Extreme. Please check the trip details to ensure it matches your fitness level.', 'general', 6),
('How do I get my booking confirmation?', 'Once your payment is verified by our team, you will receive a booking confirmation via email and in your dashboard.', 'booking', 7),
('Are solo travelers welcome?', 'Absolutely! We welcome solo travelers and can match you with a group for companionship and cost sharing.', 'general', 8);

-- Testimonials
INSERT INTO testimonials (name, designation, content, rating, trip_name, is_featured) VALUES
('Ahmed Hassan', 'Software Engineer', 'Travel With Mooro gave me the best experience of my life. The Hunza trip was beyond my imagination – crystal clear skies, warm hospitality, and professional guides.', 5, 'Hunza Valley Explorer', TRUE),
('Fatima Khan', 'Doctor', 'Fairy Meadows at night was like standing in the Milky Way. The team handled everything perfectly – highly recommended!', 5, 'Fairy Meadows Trek', TRUE),
('Usman Ali', 'Businessman', 'Skardu expedition was meticulously planned. The Deosai Plains drive was absolutely surreal. Will book again for sure!', 5, 'Skardu & Deosai Adventure', TRUE),
('Zara Malik', 'Teacher', 'The Swat tour was perfect for our family. Kids loved it, adults loved it. Professional, safe, and unforgettable memories.', 5, 'Swat Family Tour', TRUE),
('Bilal Raza', 'Architect', 'Naran Kaghan is already stunning but with Travel With Mooro''s expert guide, we discovered hidden spots tourists never see.', 5, 'Naran Kaghan Discovery', TRUE),
('Sana Qureshi', 'Journalist', 'The attention to detail is remarkable. From hotel selection to route planning, everything was first class. Best travel company in Pakistan.', 5, 'Kashmir Luxury Tour', TRUE);

-- Blog Categories
INSERT INTO blog_categories (name, slug, description) VALUES
('Travel Guides', 'travel-guides', 'Detailed guides to destinations in northern Pakistan'),
('Adventure Tips', 'adventure-tips', 'Expert advice for adventurers and trekkers'),
('Packing Advice', 'packing-advice', 'What to pack for your northern Pakistan trip'),
('Trip Stories', 'trip-stories', 'Real stories from our travelers'),
('Trekking Guides', 'trekking-guides', 'Route guides and trekking information');
