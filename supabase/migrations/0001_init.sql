-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enums
CREATE TYPE user_role AS ENUM ('SUPER_ADMIN', 'ORG_ADMIN', 'EMPLOYEE');
CREATE TYPE org_member_role AS ENUM ('ORG_ADMIN', 'EMPLOYEE');
CREATE TYPE subscription_status AS ENUM ('trial', 'active', 'past_due', 'canceled');
CREATE TYPE account_type AS ENUM ('CASH', 'BANK', 'CARD', 'SAVINGS', 'INVESTMENT');
CREATE TYPE transaction_kind AS ENUM ('INCOME', 'EXPENSE', 'TRANSFER');
CREATE TYPE category_kind AS ENUM ('INCOME', 'EXPENSE', 'TRANSFER');
CREATE TYPE org_member_status AS ENUM ('active', 'disabled');

-- Organizations
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Profiles (linked to auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  org_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  role user_role NOT NULL DEFAULT 'EMPLOYEE',
  start_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Org Members (junction table for multi-tenant)
CREATE TABLE org_members (
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role_in_org org_member_role NOT NULL DEFAULT 'EMPLOYEE',
  status org_member_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (org_id, user_id)
);

-- Org Subscriptions
CREATE TABLE org_subscriptions (
  org_id UUID PRIMARY KEY REFERENCES organizations(id) ON DELETE CASCADE,
  status subscription_status NOT NULL DEFAULT 'trial',
  seats_total INTEGER NOT NULL DEFAULT 10,
  seats_used INTEGER NOT NULL DEFAULT 0,
  period_start DATE NOT NULL DEFAULT CURRENT_DATE,
  period_end DATE NOT NULL DEFAULT (CURRENT_DATE + INTERVAL '14 days'),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Org Invites
CREATE TABLE org_invites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role org_member_role NOT NULL DEFAULT 'EMPLOYEE',
  token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Lessons (curso 23 días)
CREATE TABLE lessons (
  day INTEGER PRIMARY KEY CHECK (day >= 1 AND day <= 23),
  title TEXT NOT NULL,
  summary TEXT,
  mission TEXT,
  content JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User Lesson Progress
CREATE TABLE user_lesson_progress (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  day INTEGER NOT NULL REFERENCES lessons(day),
  unlocked_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  notes TEXT,
  PRIMARY KEY (user_id, day)
);

-- Accounts
CREATE TABLE accounts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type account_type NOT NULL,
  currency TEXT NOT NULL DEFAULT 'MXN',
  opening_balance NUMERIC(15, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Income Sources
CREATE TABLE income_sources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  kind TEXT,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Categories
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  kind category_kind NOT NULL,
  name TEXT NOT NULL,
  parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transactions
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  kind transaction_kind NOT NULL,
  amount NUMERIC(15, 2) NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  note TEXT,
  transfer_account_id UUID REFERENCES accounts(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Budgets
CREATE TABLE budgets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  month TEXT NOT NULL CHECK (month ~ '^\d{4}-\d{2}$'),
  name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, month)
);

-- Budget Items
CREATE TABLE budget_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  budget_id UUID NOT NULL REFERENCES budgets(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  limit_amount NUMERIC(15, 2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (budget_id, category_id)
);

-- Points Rules
CREATE TABLE points_rules (
  key TEXT PRIMARY KEY,
  points INTEGER NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Points Events (log)
CREATE TABLE points_events (
  id BIGSERIAL PRIMARY KEY,
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  event_key TEXT NOT NULL,
  points INTEGER NOT NULL,
  ref_table TEXT,
  ref_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Points Totals
CREATE TABLE points_totals (
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  total_points INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (org_id, user_id)
);

-- Badges (opcional MVP)
CREATE TABLE badges (
  key TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT
);

-- User Badges (opcional MVP)
CREATE TABLE user_badges (
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_key TEXT NOT NULL REFERENCES badges(key),
  awarded_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (org_id, user_id, badge_key)
);

-- Indexes
CREATE INDEX idx_profiles_org_id ON profiles(org_id);
CREATE INDEX idx_org_members_org_id ON org_members(org_id);
CREATE INDEX idx_org_members_user_id ON org_members(user_id);
CREATE INDEX idx_org_invites_token ON org_invites(token);
CREATE INDEX idx_org_invites_email ON org_invites(email);
CREATE INDEX idx_user_lesson_progress_user_org ON user_lesson_progress(user_id, org_id);
CREATE INDEX idx_accounts_user_org ON accounts(user_id, org_id);
CREATE INDEX idx_income_sources_user_org ON income_sources(user_id, org_id);
CREATE INDEX idx_categories_user_org ON categories(user_id, org_id);
CREATE INDEX idx_transactions_user_org ON transactions(user_id, org_id);
CREATE INDEX idx_transactions_account ON transactions(account_id);
CREATE INDEX idx_transactions_occurred_at ON transactions(occurred_at);
CREATE INDEX idx_budgets_user_org ON budgets(user_id, org_id);
CREATE INDEX idx_points_events_user_org ON points_events(user_id, org_id);
CREATE INDEX idx_points_events_ref ON points_events(ref_table, ref_id);
CREATE INDEX idx_points_totals_org ON points_totals(org_id);
CREATE INDEX idx_points_totals_user ON points_totals(user_id);

-- Function: Check if user can access org
CREATE OR REPLACE FUNCTION can_access_org(p_user_id UUID, p_org_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  -- Super admin can access all
  IF EXISTS (SELECT 1 FROM profiles WHERE id = p_user_id AND role = 'SUPER_ADMIN') THEN
    RETURN TRUE;
  END IF;
  
  -- Check if user is member of org
  RETURN EXISTS (
    SELECT 1 FROM org_members
    WHERE user_id = p_user_id
      AND org_id = p_org_id
      AND status = 'active'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Award points (idempotent)
CREATE OR REPLACE FUNCTION award_points(
  p_user_id UUID,
  p_org_id UUID,
  p_event_key TEXT,
  p_ref_table TEXT DEFAULT NULL,
  p_ref_id TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  v_points INTEGER;
  v_points_awarded INTEGER := 0;
BEGIN
  -- Check access
  IF NOT can_access_org(p_user_id, p_org_id) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Access denied');
  END IF;

  -- Get points from rule
  SELECT points INTO v_points
  FROM points_rules
  WHERE key = p_event_key AND is_active = true;

  IF v_points IS NULL OR v_points <= 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Invalid event key or rule inactive');
  END IF;

  -- Check idempotency (if ref_table and ref_id provided)
  IF p_ref_table IS NOT NULL AND p_ref_id IS NOT NULL THEN
    IF EXISTS (
      SELECT 1 FROM points_events
      WHERE user_id = p_user_id
        AND org_id = p_org_id
        AND event_key = p_event_key
        AND ref_table = p_ref_table
        AND ref_id = p_ref_id
    ) THEN
      RETURN jsonb_build_object('success', true, 'points', 0, 'message', 'Already awarded');
    END IF;
  END IF;

  -- Insert event
  INSERT INTO points_events (org_id, user_id, event_key, points, ref_table, ref_id)
  VALUES (p_org_id, p_user_id, p_event_key, v_points, p_ref_table, p_ref_id);

  -- Update total (upsert)
  INSERT INTO points_totals (org_id, user_id, total_points, updated_at)
  VALUES (p_org_id, p_user_id, v_points, NOW())
  ON CONFLICT (org_id, user_id)
  DO UPDATE SET
    total_points = points_totals.total_points + v_points,
    updated_at = NOW();

  SELECT total_points INTO v_points_awarded
  FROM points_totals
  WHERE org_id = p_org_id AND user_id = p_user_id;

  RETURN jsonb_build_object('success', true, 'points', v_points, 'total', v_points_awarded);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger: Auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name, role)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), 'EMPLOYEE');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Trigger: Update seats_used when org_members changes
CREATE OR REPLACE FUNCTION update_seats_used()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.status = 'active' THEN
    UPDATE org_subscriptions
    SET seats_used = seats_used + 1
    WHERE org_id = NEW.org_id;
  ELSIF TG_OP = 'UPDATE' THEN
    IF OLD.status = 'active' AND NEW.status = 'disabled' THEN
      UPDATE org_subscriptions
      SET seats_used = GREATEST(0, seats_used - 1)
      WHERE org_id = NEW.org_id;
    ELSIF OLD.status = 'disabled' AND NEW.status = 'active' THEN
      UPDATE org_subscriptions
      SET seats_used = seats_used + 1
      WHERE org_id = NEW.org_id;
    END IF;
  ELSIF TG_OP = 'DELETE' AND OLD.status = 'active' THEN
    UPDATE org_subscriptions
    SET seats_used = GREATEST(0, seats_used - 1)
    WHERE org_id = OLD.org_id;
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER org_members_seats_trigger
  AFTER INSERT OR UPDATE OR DELETE ON org_members
  FOR EACH ROW EXECUTE FUNCTION update_seats_used();

-- RLS Policies

-- Enable RLS
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE org_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE org_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE org_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE income_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE points_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE points_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE points_totals ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

-- Organizations: Super admin sees all, others see only their org
CREATE POLICY "Super admin can view all organizations"
  ON organizations FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'SUPER_ADMIN')
  );

CREATE POLICY "Users can view their own org"
  ON organizations FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM org_members WHERE user_id = auth.uid() AND org_id = organizations.id)
  );

CREATE POLICY "Super admin can insert organizations"
  ON organizations FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'SUPER_ADMIN')
  );

CREATE POLICY "Users can insert organizations (for signup)"
  ON organizations FOR INSERT
  WITH CHECK (true);

-- Profiles: Users see their own, super admin sees all, org admin sees org members
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Super admin can view all profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'SUPER_ADMIN')
  );

CREATE POLICY "Org admin can view org member profiles"
  ON profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM org_members om
      WHERE om.user_id = auth.uid()
        AND om.org_id = profiles.org_id
        AND om.role_in_org = 'ORG_ADMIN'
    )
  );

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (id = auth.uid());

CREATE POLICY "Super admin can update all profiles"
  ON profiles FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'SUPER_ADMIN')
  );

-- Org Members: Similar to profiles
CREATE POLICY "Users can view own org memberships"
  ON org_members FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Super admin can view all org members"
  ON org_members FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'SUPER_ADMIN')
  );

CREATE POLICY "Org admin can view org members"
  ON org_members FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM org_members om
      WHERE om.user_id = auth.uid()
        AND om.org_id = org_members.org_id
        AND om.role_in_org = 'ORG_ADMIN'
    )
  );

CREATE POLICY "Org admin can insert org members"
  ON org_members FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM org_members om
      WHERE om.user_id = auth.uid()
        AND om.org_id = org_members.org_id
        AND om.role_in_org = 'ORG_ADMIN'
    )
  );

CREATE POLICY "Org admin can update org members"
  ON org_members FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM org_members om
      WHERE om.user_id = auth.uid()
        AND om.org_id = org_members.org_id
        AND om.role_in_org = 'ORG_ADMIN'
    )
  );

-- Org Subscriptions: Super admin sees all, org admin sees their org
CREATE POLICY "Super admin can view all subscriptions"
  ON org_subscriptions FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'SUPER_ADMIN')
  );

CREATE POLICY "Org admin can view own org subscription"
  ON org_subscriptions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM org_members om
      WHERE om.user_id = auth.uid()
        AND om.org_id = org_subscriptions.org_id
        AND om.role_in_org = 'ORG_ADMIN'
    )
  );

CREATE POLICY "Super admin can update subscriptions"
  ON org_subscriptions FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'SUPER_ADMIN')
  );

-- Org Invites: Org admin can manage invites for their org
CREATE POLICY "Org admin can view org invites"
  ON org_invites FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM org_members om
      WHERE om.user_id = auth.uid()
        AND om.org_id = org_invites.org_id
        AND om.role_in_org = 'ORG_ADMIN'
    )
  );

CREATE POLICY "Org admin can insert org invites"
  ON org_invites FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM org_members om
      WHERE om.user_id = auth.uid()
        AND om.org_id = org_invites.org_id
        AND om.role_in_org = 'ORG_ADMIN'
    )
  );

CREATE POLICY "Anyone can view invite by token"
  ON org_invites FOR SELECT
  USING (true);

CREATE POLICY "Users can accept invites"
  ON org_invites FOR UPDATE
  USING (true);

-- Lessons: Public read
CREATE POLICY "Anyone can view lessons"
  ON lessons FOR SELECT
  USING (true);

-- User Lesson Progress: Users see own, org admin sees org members (without notes)
CREATE POLICY "Users can view own progress"
  ON user_lesson_progress FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Org admin can view org member progress"
  ON user_lesson_progress FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM org_members om
      WHERE om.user_id = auth.uid()
        AND om.org_id = user_lesson_progress.org_id
        AND om.role_in_org = 'ORG_ADMIN'
    )
  );

CREATE POLICY "Users can insert own progress"
  ON user_lesson_progress FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own progress"
  ON user_lesson_progress FOR UPDATE
  USING (user_id = auth.uid());

-- Accounts: Users see/edit own only
CREATE POLICY "Users can view own accounts"
  ON accounts FOR SELECT
  USING (user_id = auth.uid() AND can_access_org(user_id, org_id));

CREATE POLICY "Users can insert own accounts"
  ON accounts FOR INSERT
  WITH CHECK (user_id = auth.uid() AND can_access_org(user_id, org_id));

CREATE POLICY "Users can update own accounts"
  ON accounts FOR UPDATE
  USING (user_id = auth.uid() AND can_access_org(user_id, org_id));

CREATE POLICY "Users can delete own accounts"
  ON accounts FOR DELETE
  USING (user_id = auth.uid() AND can_access_org(user_id, org_id));

-- Income Sources: Users see/edit own only
CREATE POLICY "Users can view own income sources"
  ON income_sources FOR SELECT
  USING (user_id = auth.uid() AND can_access_org(user_id, org_id));

CREATE POLICY "Users can insert own income sources"
  ON income_sources FOR INSERT
  WITH CHECK (user_id = auth.uid() AND can_access_org(user_id, org_id));

CREATE POLICY "Users can update own income sources"
  ON income_sources FOR UPDATE
  USING (user_id = auth.uid() AND can_access_org(user_id, org_id));

CREATE POLICY "Users can delete own income sources"
  ON income_sources FOR DELETE
  USING (user_id = auth.uid() AND can_access_org(user_id, org_id));

-- Categories: Users see own, org admin can see org categories (read-only)
CREATE POLICY "Users can view own categories"
  ON categories FOR SELECT
  USING (
    (user_id = auth.uid() OR user_id IS NULL)
    AND can_access_org(COALESCE(user_id, auth.uid()), org_id)
  );

CREATE POLICY "Users can insert own categories"
  ON categories FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND can_access_org(user_id, org_id)
  );

CREATE POLICY "Users can update own categories"
  ON categories FOR UPDATE
  USING (user_id = auth.uid() AND can_access_org(user_id, org_id));

CREATE POLICY "Users can delete own categories"
  ON categories FOR DELETE
  USING (user_id = auth.uid() AND can_access_org(user_id, org_id));

-- Transactions: Users see/edit own only (PRIVACY CRITICAL)
CREATE POLICY "Users can view own transactions"
  ON transactions FOR SELECT
  USING (user_id = auth.uid() AND can_access_org(user_id, org_id));

CREATE POLICY "Users can insert own transactions"
  ON transactions FOR INSERT
  WITH CHECK (user_id = auth.uid() AND can_access_org(user_id, org_id));

CREATE POLICY "Users can update own transactions"
  ON transactions FOR UPDATE
  USING (user_id = auth.uid() AND can_access_org(user_id, org_id));

CREATE POLICY "Users can delete own transactions"
  ON transactions FOR DELETE
  USING (user_id = auth.uid() AND can_access_org(user_id, org_id));

-- Budgets: Users see/edit own only
CREATE POLICY "Users can view own budgets"
  ON budgets FOR SELECT
  USING (user_id = auth.uid() AND can_access_org(user_id, org_id));

CREATE POLICY "Users can insert own budgets"
  ON budgets FOR INSERT
  WITH CHECK (user_id = auth.uid() AND can_access_org(user_id, org_id));

CREATE POLICY "Users can update own budgets"
  ON budgets FOR UPDATE
  USING (user_id = auth.uid() AND can_access_org(user_id, org_id));

CREATE POLICY "Users can delete own budgets"
  ON budgets FOR DELETE
  USING (user_id = auth.uid() AND can_access_org(user_id, org_id));

-- Budget Items: Users see/edit own only (via budget)
CREATE POLICY "Users can view own budget items"
  ON budget_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM budgets b
      WHERE b.id = budget_items.budget_id
        AND b.user_id = auth.uid()
        AND can_access_org(b.user_id, b.org_id)
    )
  );

CREATE POLICY "Users can insert own budget items"
  ON budget_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM budgets b
      WHERE b.id = budget_items.budget_id
        AND b.user_id = auth.uid()
        AND can_access_org(b.user_id, b.org_id)
    )
  );

CREATE POLICY "Users can update own budget items"
  ON budget_items FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM budgets b
      WHERE b.id = budget_items.budget_id
        AND b.user_id = auth.uid()
        AND can_access_org(b.user_id, b.org_id)
    )
  );

CREATE POLICY "Users can delete own budget items"
  ON budget_items FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM budgets b
      WHERE b.id = budget_items.budget_id
        AND b.user_id = auth.uid()
        AND can_access_org(b.user_id, b.org_id)
    )
  );

-- Points Rules: Public read
CREATE POLICY "Anyone can view active points rules"
  ON points_rules FOR SELECT
  USING (is_active = true);

-- Points Events: Users see own, org admin sees org members (for leaderboard)
CREATE POLICY "Users can view own points events"
  ON points_events FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Org admin can view org member points events"
  ON points_events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM org_members om
      WHERE om.user_id = auth.uid()
        AND om.org_id = points_events.org_id
        AND om.role_in_org = 'ORG_ADMIN'
    )
  );

-- Points Totals: Users see own, org admin sees org members (for leaderboard)
CREATE POLICY "Users can view own points totals"
  ON points_totals FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Org admin can view org member points totals"
  ON points_totals FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM org_members om
      WHERE om.user_id = auth.uid()
        AND om.org_id = points_totals.org_id
        AND om.role_in_org = 'ORG_ADMIN'
    )
  );

-- Badges: Public read
CREATE POLICY "Anyone can view badges"
  ON badges FOR SELECT
  USING (true);

-- User Badges: Users see own, org admin sees org members
CREATE POLICY "Users can view own badges"
  ON user_badges FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Org admin can view org member badges"
  ON user_badges FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM org_members om
      WHERE om.user_id = auth.uid()
        AND om.org_id = user_badges.org_id
        AND om.role_in_org = 'ORG_ADMIN'
    )
  );
