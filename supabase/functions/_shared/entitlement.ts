import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { storedPremiumIsActive } from "./premium-state.ts";

export type Entitlement = { userId: string | null; isAdmin: boolean; isPremium: boolean };

/**
 * Server-side Premium decision: admin role, confirmed lifetime unlock, or a
 * stored active paid subscription. Anonymous or invalid tokens get no access.
 */
export async function getEntitlement(req: Request): Promise<Entitlement> {
  const none: Entitlement = { userId: null, isAdmin: false, isPremium: false };
  const header = req.headers.get("Authorization") || "";
  const token = header.replace(/^Bearer\s+/i, "").trim();
  if (!token) return none;

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } },
  );
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) return none;
  const userId = data.user.id;

  const [roles, unlocks, subs] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", userId),
    supabase.from("lifetime_unlocks").select("product").eq("user_id", userId).eq("product", "full_premium"),
    supabase.from("subscriptions").select("is_premium, status, current_period_end").eq("user_id", userId),
  ]);
  const isAdmin = !!roles.data?.some((r: { role: string }) => r.role === "admin");
  const lifetime = (unlocks.data?.length ?? 0) > 0;
  const subscribed = !!subs.data?.some((row) => storedPremiumIsActive(row));
  return { userId, isAdmin, isPremium: isAdmin || lifetime || subscribed };
}
