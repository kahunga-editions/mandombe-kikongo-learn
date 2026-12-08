import { requireAuth, unauthorizedResponse } from "../_shared/auth.ts";
import words from "../_shared/studioWords.json" with { type: "json" };

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Recording prompts for the private studio: admin accounts only.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const auth = await requireAuth(req, { requireAdmin: true });
  if (!auth.ok) return unauthorizedResponse(auth, corsHeaders);
  return new Response(JSON.stringify({ words }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
