import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { LESSONS_CORPUS, filterLessons, getExercisesByLesson } from "../_shared/lessons-corpus.ts";
import { getEntitlement } from "../_shared/entitlement.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Sign-in is required, and advanced lessons are only returned to Premium accounts.
    const ent = await getEntitlement(req);
    if (!ent.userId) return json({ error: "Authentication required" }, 401);

    const url = new URL(req.url);
    const level = url.searchParams.get("level") ?? undefined;
    const topic = url.searchParams.get("topic") ?? undefined;
    const lessonId = url.searchParams.get("lesson_id") ?? undefined;
    const type = url.searchParams.get("type") ?? undefined;
    const mode = url.searchParams.get("mode") ?? "lessons";

    const advancedIds = new Set(LESSONS_CORPUS.filter((l) => l.level === "advanced").map((l) => l.id));
    let payload: unknown;
    if (mode === "exercises") {
      const rows = getExercisesByLesson(lessonId, type);
      payload = ent.isPremium ? rows : rows.filter((r) => !advancedIds.has(r.lesson_id));
    } else {
      const rows = level || topic ? filterLessons(level, topic) : LESSONS_CORPUS;
      payload = ent.isPremium ? rows : rows.filter((l) => l.level !== "advanced");
    }

    return json(payload);
  } catch (e) {
    console.error("lessons-data error:", e);
    return json({ error: "Unavailable" }, 500);
  }
});
