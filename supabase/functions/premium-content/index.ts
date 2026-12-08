import { getEntitlement } from "../_shared/entitlement.ts";
import {
  KILOLAKA_ADVANCED_MEANINGS,
  STORY_PREMIUM_PANELS,
  VOCAB_PREMIUM_WORDS,
} from "../_shared/premium-content.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const ent = await getEntitlement(req);
    if (!ent.userId) return json({ error: "Authentication required" }, 401);
    if (!ent.isPremium) return json({ error: "Premium required" }, 403);
    return json({
      storyPanels: STORY_PREMIUM_PANELS,
      vocabWords: VOCAB_PREMIUM_WORDS,
      kilolakaMeanings: KILOLAKA_ADVANCED_MEANINGS,
    });
  } catch (e) {
    console.error("premium-content error:", e);
    return json({ error: "Unavailable" }, 500);
  }
});
