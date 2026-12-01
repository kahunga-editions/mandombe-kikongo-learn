import { findMbutaRecording, normalizeVoiceText } from "@/lib/mbutaVoice";

export function normalizePhraseKey(text: string): string {
  return normalizeVoiceText(text);
}

export async function findPhraseRecording(text: string): Promise<string | null> {
  return findMbutaRecording(text);
}
