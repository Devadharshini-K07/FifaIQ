-- Enum for user roles (idempotent)
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('fan', 'volunteer', 'manager');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create a table for public profiles
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL PRIMARY KEY,
  updated_at TIMESTAMP WITH TIME ZONE,
  role user_role DEFAULT 'fan'::user_role NOT NULL,
  language_preference TEXT DEFAULT 'en' NOT NULL
);

-- Set up Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON profiles;
CREATE POLICY "Public profiles are viewable by everyone."
  ON profiles FOR SELECT
  USING ( true );

DROP POLICY IF EXISTS "Users can insert their own profile." ON profiles;
CREATE POLICY "Users can insert their own profile."
  ON profiles FOR INSERT
  WITH CHECK ( auth.uid() = id );

DROP POLICY IF EXISTS "Users can update own profile." ON profiles;
CREATE POLICY "Users can update own profile."
  ON profiles FOR UPDATE
  USING ( auth.uid() = id );

-- This trigger automatically creates a profile entry when a new user signs up via Supabase Auth.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, language_preference)
  VALUES (
    NEW.id,
    -- Extract role from metadata, fallback to 'fan'
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'fan'::user_role),
    -- Extract language preference from metadata, fallback to 'en'
    COALESCE(NEW.raw_user_meta_data->>'language_preference', 'en')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Green Stars Persistence
CREATE TABLE IF NOT EXISTS green_stars_submissions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  match_id TEXT NOT NULL,
  transport_mode TEXT NOT NULL,
  green_actions TEXT[] NOT NULL,
  total_stars INTEGER NOT NULL,
  ai_summary TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, match_id)
);

ALTER TABLE green_stars_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own green stars." 
  ON green_stars_submissions FOR SELECT 
  USING ( auth.uid() = user_id );

CREATE POLICY "Users can insert their own green stars." 
  ON green_stars_submissions FOR INSERT 
  WITH CHECK ( auth.uid() = user_id );

CREATE POLICY "Managers can view all green stars." 
  ON green_stars_submissions FOR SELECT 
  USING ( EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'manager'
  ) );

-- Emergency Reports Persistence
DO $$ BEGIN
    CREATE TYPE emergency_status AS ENUM ('Pending', 'Assigned', 'In Progress', 'Resolved');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS emergency_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  reporter_name TEXT,
  category TEXT NOT NULL,
  severity TEXT,
  description TEXT,
  location TEXT NOT NULL,
  status emergency_status DEFAULT 'Pending'::emergency_status NOT NULL,
  assigned_volunteer UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE emergency_reports ENABLE ROW LEVEL SECURITY;

-- SELECT Policies
CREATE POLICY "Fans can view own emergency reports."
  ON emergency_reports FOR SELECT
  USING ( auth.uid() = user_id );

CREATE POLICY "Managers can view all emergency reports."
  ON emergency_reports FOR SELECT
  USING ( EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'manager'
  ) );

CREATE POLICY "Volunteers can view assigned reports."
  ON emergency_reports FOR SELECT
  USING ( auth.uid() = assigned_volunteer );

-- INSERT Policy
CREATE POLICY "Fans can insert emergency reports."
  ON emergency_reports FOR INSERT
  WITH CHECK ( auth.uid() = user_id );

-- UPDATE Policies
CREATE POLICY "Managers can update all emergency reports."
  ON emergency_reports FOR UPDATE
  USING ( EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'manager'
  ) );

CREATE POLICY "Volunteers can update assigned reports."
  ON emergency_reports FOR UPDATE
  USING ( auth.uid() = assigned_volunteer );

-- Broadcast Notifications
CREATE TABLE IF NOT EXISTS broadcast_notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  priority TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE broadcast_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view broadcast notifications." 
  ON broadcast_notifications FOR SELECT USING (true);

CREATE POLICY "Managers can insert broadcast notifications." 
  ON broadcast_notifications FOR INSERT 
  WITH CHECK ( EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'manager'
  ) );

-- Volunteer Portal & AI Assistant Schema
ALTER TYPE emergency_status ADD VALUE IF NOT EXISTS 'Accepted';
ALTER TYPE emergency_status ADD VALUE IF NOT EXISTS 'On The Way';
ALTER TYPE emergency_status ADD VALUE IF NOT EXISTS 'Arrived';

ALTER TABLE emergency_reports ADD COLUMN IF NOT EXISTS resolution_notes TEXT;
ALTER TABLE emergency_reports ADD COLUMN IF NOT EXISTS ai_incident_brief TEXT;

CREATE TABLE IF NOT EXISTS direct_notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role_target TEXT,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE direct_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own or manager notifications." 
  ON direct_notifications FOR SELECT 
  USING ( auth.uid() = user_id OR (role_target = 'manager' AND EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'manager')) );

CREATE POLICY "Volunteers can insert notifications." 
  ON direct_notifications FOR INSERT 
  WITH CHECK ( EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'volunteer') );

-- Matches (For Match Status)
CREATE TABLE IF NOT EXISTS matches (
  id TEXT PRIMARY KEY,
  status TEXT DEFAULT 'Active' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view matches" ON matches FOR SELECT USING (true);
CREATE POLICY "Managers can update matches" ON matches FOR UPDATE USING ( EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'manager') );
CREATE POLICY "Managers can insert matches" ON matches FOR INSERT WITH CHECK ( EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'manager') );

-- Lucky Draw Winners
CREATE TABLE IF NOT EXISTS lucky_draw_winners (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  winner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  match_id TEXT REFERENCES matches(id) ON DELETE CASCADE NOT NULL,
  prize TEXT NOT NULL,
  collection_location TEXT NOT NULL,
  collection_time TEXT NOT NULL,
  status TEXT DEFAULT 'Pending Collection' NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(match_id)
);

ALTER TABLE lucky_draw_winners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view lucky draw winners" ON lucky_draw_winners FOR SELECT USING (true);
CREATE POLICY "Managers can insert lucky draw winners" ON lucky_draw_winners FOR INSERT WITH CHECK ( EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'manager') );
CREATE POLICY "Managers can update lucky draw winners" ON lucky_draw_winners FOR UPDATE USING ( EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'manager') );
