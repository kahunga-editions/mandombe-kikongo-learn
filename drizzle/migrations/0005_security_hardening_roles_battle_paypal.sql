CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
  AND (
    _user_id = auth.uid()
    OR (auth.uid() IS NULL AND coalesce(auth.role(), '') <> 'anon')
    OR EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid() AND role = 'admin'::public.app_role
    )
  )
$$;

DROP POLICY IF EXISTS "Users can insert own battle profile" ON public.battle_profiles;
DROP POLICY IF EXISTS "Users can update own battle profile" ON public.battle_profiles;
REVOKE INSERT, UPDATE, DELETE ON public.battle_profiles FROM authenticated, anon;

CREATE OR REPLACE FUNCTION public.ensure_battle_profile()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  INSERT INTO public.battle_profiles (user_id, battle_name)
  SELECT u.id, split_part(u.email, '@', 1)
  FROM auth.users u
  WHERE u.id = auth.uid()
    AND NOT EXISTS (SELECT 1 FROM public.battle_profiles b WHERE b.user_id = u.id);
END;
$$;

CREATE OR REPLACE FUNCTION public.record_battle_result(_difficulty text, _score numeric)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_ai integer;
  v_elo integer;
  v_new integer;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  v_ai := CASE _difficulty WHEN 'easy' THEN 1000 WHEN 'medium' THEN 1400 WHEN 'hard' THEN 1750 END;
  IF v_ai IS NULL OR _score NOT IN (0, 0.5, 1) THEN
    RAISE EXCEPTION 'Invalid battle result';
  END IF;
  SELECT elo INTO v_elo FROM public.battle_profiles WHERE user_id = auth.uid() FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Battle profile not found';
  END IF;
  v_new := round(v_elo + 32 * (_score - 1 / (1 + power(10::numeric, (v_ai - v_elo) / 400.0))));
  UPDATE public.battle_profiles SET
    elo = v_new,
    league = public.compute_league(v_new),
    wins = wins + CASE WHEN _score = 1 THEN 1 ELSE 0 END,
    losses = losses + CASE WHEN _score = 0 THEN 1 ELSE 0 END,
    draws = draws + CASE WHEN _score = 0.5 THEN 1 ELSE 0 END,
    games_played = games_played + 1
  WHERE user_id = auth.uid();
  RETURN v_new;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.ensure_battle_profile() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.record_battle_result(text, numeric) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.ensure_battle_profile() TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_battle_result(text, numeric) TO authenticated;

CREATE TABLE public.paypal_orders (
  order_id text PRIMARY KEY,
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.paypal_orders TO service_role;
ALTER TABLE public.paypal_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages PayPal orders" ON public.paypal_orders
  FOR ALL TO service_role USING (true) WITH CHECK (true);