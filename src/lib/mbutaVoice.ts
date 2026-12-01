/** Permanent, locally converted speech only. No commercial TTS or source voices. */
export type MbutaRecording = { lang: string; text: string; url: string };
export type MbutaCatalogue = {
  version: number;
  voice: string;
  entries: MbutaRecording[];
};

export function normalizeVoiceText(text: string): string {
  return text.normalize("NFC").toLowerCase()
    .replace(/[.,!?;:"\u00ab\u00bb()]/g, " ")
    .replace(/\s+/g, " ").trim();
}

export function selectMbutaRecording(
  catalogue: MbutaCatalogue, text: string, lang: string,
): string | null {
  if (catalogue.voice !== "mbuta-matondo" || catalogue.version !== 1) return null;
  const key = normalizeVoiceText(text);
  if (!key) return null;
  const entry = catalogue.entries.find((e) => e.lang === lang && normalizeVoiceText(e.text) === key);
  // Only the immutable, uploaded converted-audio catalogue is trusted.
  return entry?.url.startsWith("/__l5e/assets-v1/") ? entry.url : null;
}

let cataloguePromise: Promise<MbutaCatalogue> | null = null;

async function loadCatalogue(): Promise<MbutaCatalogue> {
  if (!cataloguePromise) {
    cataloguePromise = fetch("/audio/mbuta/manifest.json", { cache: "no-cache" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Audio catalogue unavailable");
        const data = await response.json();
        if (!Array.isArray(data.entries)) throw new Error("Invalid audio catalogue");
        return data as MbutaCatalogue;
      }).catch((error) => {
        cataloguePromise = null;
        throw error;
      });
  }
  return cataloguePromise;
}

export async function findMbutaRecording(text: string, lang = "lari"): Promise<string | null> {
  return selectMbutaRecording(await loadCatalogue(), text, lang);
}

export async function createMbutaAudio(text: string, lang = "lari"): Promise<HTMLAudioElement> {
  const url = await findMbutaRecording(text, lang);
  if (!url) throw new Error("Mbuta Matondo audio unavailable for this text");
  return new Audio(url);
}