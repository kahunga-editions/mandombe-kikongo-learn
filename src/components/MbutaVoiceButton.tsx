import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Volume2, VolumeX } from "lucide-react";
import { createMbutaAudio } from "@/lib/mbutaVoice";
import { Button } from "@/components/ui/button";

interface Props {
  text: string;
  lang?: string;
  className?: string;
}

export default function MbutaVoiceButton({ text, lang = "lari", className = "" }: Props) {
  const [state, setState] = useState<"idle" | "loading" | "playing" | "error">("idle");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const generation = useRef(0);

  useEffect(() => {
    generation.current++;
    setState("idle");
    return () => {
      generation.current++;
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, [text, lang]);

  const play = useCallback(async () => {
    if (state === "loading" || state === "playing") return;
    const current = generation.current;
    setState("loading");
    try {
      const audio = await createMbutaAudio(text, lang);
      if (current !== generation.current) return;
      audioRef.current = audio;
      audio.onended = () => current === generation.current && setState("idle");
      audio.onerror = () => current === generation.current && setState("error");
      await audio.play();
      if (current === generation.current) setState("playing");
    } catch {
      if (current === generation.current) setState("error");
    }
  }, [text, lang, state]);

  if (!text.trim()) return null;
  return (
    <Button
      type="button" variant="ghost" size="icon" onClick={play}
      disabled={state === "loading"}
      aria-label={`Écouter "${text}"`}
      title={state === "error" ? "Audio Mbuta Matondo indisponible" : `Écouter "${text}"`}
      className={`h-8 w-8 shrink-0 rounded-full p-0 hover:bg-primary/10 ${
        state === "error" ? "text-destructive" : state === "playing"
          ? "text-primary motion-safe:animate-pulse" : "text-muted-foreground hover:text-primary"
      } ${className}`}
    >
      {state === "loading" ? <Loader2 className="motion-safe:animate-spin" />
        : state === "error" ? <VolumeX /> : <Volume2 />}
    </Button>
  );
}