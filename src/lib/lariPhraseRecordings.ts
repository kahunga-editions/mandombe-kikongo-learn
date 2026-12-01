// Enregistrements de phrases lari conservés sur le site (public/audio/lari/phrases).
// Source : tableau de l'utilisatrice, copié une fois ; aucune dépendance externe.

let manifestPromise: Promise<Map<string, string>> | null = null;

export function normalizePhraseKey(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[.,!?;:"'\u00ab\u00bb()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function loadManifest(): Promise<Map<string, string>> {
  if (!manifestPromise) {
    manifestPromise = fetch("/audio/lari/phrases/manifest.json")
      .then((r) => (r.ok ? r.json() : {}))
      .then((data: Record<string, string>) => {
        const map = new Map<string, string>();
        for (const [k, v] of Object.entries(data)) {
          const key = normalizePhraseKey(k);
          if (key && !map.has(key)) map.set(key, v);
        }
        return map;
      })
      .catch(() => new Map<string, string>());
  }
  return manifestPromise;
}

export async function findPhraseRecording(text: string): Promise<string | null> {
  const map = await loadManifest();
  return map.get(normalizePhraseKey(text)) ?? null;
}
