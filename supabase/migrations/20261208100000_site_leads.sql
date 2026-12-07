-- Migration: Site leads
-- One inbox for every enquiry that reaches StonesDekho directly (website chat
-- assistant, contact form, mobile app help screen), so the admin team can follow up.
-- Inserts happen only from the server (service role); admins read and update.

CREATE TABLE IF NOT EXISTS public.site_leads (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  source       text        NOT NULL CHECK (source IN ('chatbot', 'contact_form', 'mobile_app', 'whatsapp')),
  status       text        NOT NULL DEFAULT 'new'
                           CHECK (status IN ('new', 'contacted', 'qualified', 'converted', 'closed')),
  name         text        CHECK (char_length(name) <= 120),
  phone        text        CHECK (char_length(phone) <= 20),
  email        text        CHECK (char_length(email) <= 254),
  city         text        CHECK (char_length(city) <= 120),
  stone        text        CHECK (char_length(stone) <= 200),
  quantity     text        CHECK (char_length(quantity) <= 120),
  message      text        CHECK (char_length(message) <= 2000),
  intent       text        CHECK (intent IN ('buy', 'sell', 'support', 'other')),
  page_path    text        CHECK (char_length(page_path) <= 500),
  user_id      uuid        REFERENCES public.profiles(id) ON DELETE SET NULL,
  admin_notes  text        CHECK (char_length(admin_notes) <= 4000),
  assigned_to  uuid        REFERENCES public.profiles(id) ON DELETE SET NULL,
  follow_up_at timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT site_leads_contact_present CHECK (phone IS NOT NULL OR email IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_site_leads_created_at ON public.site_leads (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_site_leads_status     ON public.site_leads (status);
CREATE INDEX IF NOT EXISTS idx_site_leads_source     ON public.site_leads (source);
CREATE INDEX IF NOT EXISTS idx_site_leads_follow_up  ON public.site_leads (follow_up_at) WHERE follow_up_at IS NOT NULL;

CREATE OR REPLACE FUNCTION public.site_leads_touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_site_leads_updated_at ON public.site_leads;
CREATE TRIGGER trg_site_leads_updated_at
  BEFORE UPDATE ON public.site_leads
  FOR EACH ROW EXECUTE FUNCTION public.site_leads_touch_updated_at();

ALTER TABLE public.site_leads ENABLE ROW LEVEL SECURITY;

-- Visitors never touch this table directly: the website writes through the server.
REVOKE ALL ON public.site_leads FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.site_leads FROM authenticated;

DROP POLICY IF EXISTS "Admins read site leads" ON public.site_leads;
CREATE POLICY "Admins read site leads"
  ON public.site_leads FOR SELECT
  TO authenticated
  USING (public.is_admin());


DROP POLICY IF EXISTS "Service role manages site leads" ON public.site_leads;
CREATE POLICY "Service role manages site leads"
  ON public.site_leads FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Admins change status / notes only through this function, so every change is audited.
CREATE OR REPLACE FUNCTION public.admin_update_site_lead(
  _lead_id uuid,
  _status text,
  _admin_notes text DEFAULT NULL
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  _old_status text;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator privileges are required' USING ERRCODE = '42501';
  END IF;
  IF _status NOT IN ('new', 'contacted', 'qualified', 'converted', 'closed') THEN
    RAISE EXCEPTION 'Invalid lead status' USING ERRCODE = '22023';
  END IF;

  SELECT status INTO _old_status FROM public.site_leads WHERE id = _lead_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Lead not found' USING ERRCODE = 'P0002';
  END IF;

  UPDATE public.site_leads
     SET status = _status,
         admin_notes = CASE WHEN _admin_notes IS NULL THEN admin_notes ELSE NULLIF(left(btrim(_admin_notes), 4000), '') END
   WHERE id = _lead_id;

  PERFORM public._write_audit_log(
    'site_lead.update',
    'site_lead',
    _lead_id,
    jsonb_build_object('from', _old_status, 'to', _status, 'notes_changed', _admin_notes IS NOT NULL)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_update_site_lead(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_update_site_lead(uuid, text, text) TO authenticated;

-- Owner and next follow-up. Pass NULL to clear either. The owner must be an admin.
CREATE OR REPLACE FUNCTION public.admin_set_site_lead_followup(
  _lead_id uuid,
  _assigned_to uuid,
  _follow_up_at timestamptz
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator privileges are required' USING ERRCODE = '42501';
  END IF;
  IF _assigned_to IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.user_roles r WHERE r.user_id = _assigned_to AND r.role IN ('admin', 'super_admin')
  ) THEN
    RAISE EXCEPTION 'Leads can only be assigned to an admin' USING ERRCODE = '22023';
  END IF;

  UPDATE public.site_leads
     SET assigned_to = _assigned_to,
         follow_up_at = _follow_up_at
   WHERE id = _lead_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Lead not found' USING ERRCODE = 'P0002';
  END IF;

  PERFORM public._write_audit_log(
    'site_lead.followup',
    'site_lead',
    _lead_id,
    jsonb_build_object('assigned_to', _assigned_to, 'follow_up_at', _follow_up_at)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_set_site_lead_followup(uuid, uuid, timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_site_lead_followup(uuid, uuid, timestamptz) TO authenticated;

COMMENT ON TABLE public.site_leads IS
  'Enquiries that reach StonesDekho directly: website chat assistant, contact form and WhatsApp clicks. Managed from the admin Leads page.';
