-- CampusConnect Milestone 1: Foundation Schema, Triggers, and Tenant-Isolated RLS

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Updated_at trigger helper
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 2. Universities (Tenants)
CREATE TABLE public.universities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 3),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'suspended')),
  require_join_approval BOOLEAN NOT NULL DEFAULT TRUE,
  enrollment_mode TEXT NOT NULL DEFAULT 'approval_required' CHECK (enrollment_mode IN ('approval_required', 'instant')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_universities_status ON public.universities(status);

CREATE TRIGGER trg_universities_updated_at
  BEFORE UPDATE ON public.universities
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Profiles (1:1 with auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  is_platform_owner BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Prevent non-platform-owners from escalating is_platform_owner via profile update
CREATE OR REPLACE FUNCTION public.prevent_platform_owner_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.is_platform_owner IS DISTINCT FROM OLD.is_platform_owner THEN
    IF auth.uid() IS NOT NULL THEN
      RAISE EXCEPTION 'Cannot modify is_platform_owner from client context';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_profiles_prevent_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_platform_owner_escalation();

-- Auto-create profile when a new auth user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4. University Memberships
CREATE TABLE public.university_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  university_id UUID NOT NULL REFERENCES public.universities(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('student', 'teacher', 'university_admin')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'rejected', 'suspended')),
  invited_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, university_id)
);

CREATE INDEX idx_memberships_user_id ON public.university_memberships(user_id);
CREATE INDEX idx_memberships_university_id ON public.university_memberships(university_id);
CREATE INDEX idx_memberships_uni_role_status ON public.university_memberships(university_id, role, status);

CREATE TRIGGER trg_memberships_updated_at
  BEFORE UPDATE ON public.university_memberships
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Audit Logs
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  university_id UUID REFERENCES public.universities(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_university_id ON public.audit_logs(university_id);
CREATE INDEX idx_audit_logs_actor_id ON public.audit_logs(actor_id);

-- 6. RLS Helper Functions (SECURITY DEFINER to avoid recursive RLS lookups)
CREATE OR REPLACE FUNCTION public.is_platform_owner()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND is_platform_owner = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.has_university_role(p_university_id UUID, p_roles TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.university_memberships
    WHERE user_id = auth.uid()
      AND university_id = p_university_id
      AND status = 'active'
      AND role = ANY(p_roles)
  );
$$;

CREATE OR REPLACE FUNCTION public.is_active_university_member(p_university_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.university_memberships
    WHERE user_id = auth.uid()
      AND university_id = p_university_id
      AND status = 'active'
  );
$$;

-- 7. Enable RLS on all tables
ALTER TABLE public.universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.university_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 8. RLS Policies: universities
CREATE POLICY "universities_select"
  ON public.universities FOR SELECT
  TO authenticated
  USING (
    status = 'active'
    OR public.is_platform_owner()
    OR EXISTS (
      SELECT 1 FROM public.university_memberships m
      WHERE m.university_id = universities.id AND m.user_id = auth.uid()
    )
  );

CREATE POLICY "universities_insert_application"
  ON public.universities FOR INSERT
  TO authenticated
  WITH CHECK (
    status = 'pending' OR public.is_platform_owner()
  );

CREATE POLICY "universities_update"
  ON public.universities FOR UPDATE
  TO authenticated
  USING (
    public.is_platform_owner()
    OR public.has_university_role(id, ARRAY['university_admin'])
  )
  WITH CHECK (
    public.is_platform_owner()
    OR public.has_university_role(id, ARRAY['university_admin'])
  );

-- 9. RLS Policies: profiles
CREATE POLICY "profiles_select"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    id = auth.uid()
    OR public.is_platform_owner()
    OR EXISTS (
      SELECT 1
      FROM public.university_memberships admin_m
      JOIN public.university_memberships target_m
        ON admin_m.university_id = target_m.university_id
      WHERE admin_m.user_id = auth.uid()
        AND admin_m.role = 'university_admin'
        AND admin_m.status = 'active'
        AND target_m.user_id = profiles.id
    )
  );

CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- 10. RLS Policies: university_memberships
CREATE POLICY "memberships_select"
  ON public.university_memberships FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR public.is_platform_owner()
    OR public.has_university_role(university_id, ARRAY['university_admin'])
  );

CREATE POLICY "memberships_insert_self_or_admin"
  ON public.university_memberships FOR INSERT
  TO authenticated
  WITH CHECK (
    (
      user_id = auth.uid()
      AND role IN ('student', 'teacher')
      AND EXISTS (
        SELECT 1 FROM public.universities u
        WHERE u.id = university_id
          AND u.status = 'active'
          AND (
            (u.require_join_approval = TRUE AND status = 'pending')
            OR (u.require_join_approval = FALSE AND status = 'active')
          )
      )
    )
    OR public.has_university_role(university_id, ARRAY['university_admin'])
    OR public.is_platform_owner()
  );

CREATE POLICY "memberships_update_admin_or_owner"
  ON public.university_memberships FOR UPDATE
  TO authenticated
  USING (
    public.has_university_role(university_id, ARRAY['university_admin'])
    OR public.is_platform_owner()
  )
  WITH CHECK (
    public.has_university_role(university_id, ARRAY['university_admin'])
    OR public.is_platform_owner()
  );

CREATE POLICY "memberships_delete_admin_or_owner"
  ON public.university_memberships FOR DELETE
  TO authenticated
  USING (
    public.has_university_role(university_id, ARRAY['university_admin'])
    OR public.is_platform_owner()
  );

-- 11. RLS Policies: audit_logs
CREATE POLICY "audit_logs_select"
  ON public.audit_logs FOR SELECT
  TO authenticated
  USING (
    public.is_platform_owner()
    OR (
      university_id IS NOT NULL
      AND public.has_university_role(university_id, ARRAY['university_admin'])
    )
  );

CREATE POLICY "audit_logs_insert"
  ON public.audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (actor_id = auth.uid());
