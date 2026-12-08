import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface PremiumVocabEntry {
  lari: string;
  french: string;
  english: string;
  portuguese: string;
  note?: string;
}

export interface PremiumContent {
  storyPanels: { lari: string; mandombe?: string; french: string }[];
  vocabWords: Record<string, PremiumVocabEntry[]>;
  kilolakaMeanings: Record<string, Record<string, string>>;
}

let cache: { userId: string; promise: Promise<PremiumContent | null> } | null = null;

const load = async (): Promise<PremiumContent | null> => {
  const { data, error } = await supabase.functions.invoke("premium-content", { body: {} });
  if (error || !data?.storyPanels) return null;
  return data as PremiumContent;
};

/**
 * Premium-only texts are not shipped with the site: they are fetched once the
 * server has confirmed the signed-in account has Premium access.
 */
export const usePremiumContent = (): PremiumContent | null => {
  const { user, isPremium } = useAuth();
  const [content, setContent] = useState<PremiumContent | null>(null);

  useEffect(() => {
    if (!user || !isPremium) {
      setContent(null);
      return;
    }
    if (!cache || cache.userId !== user.id) cache = { userId: user.id, promise: load() };
    let active = true;
    const current = cache;
    current.promise.then((value) => {
      if (!value && cache === current) cache = null;
      if (active) setContent(value);
    });
    return () => {
      active = false;
    };
  }, [user, isPremium]);

  return content;
};
