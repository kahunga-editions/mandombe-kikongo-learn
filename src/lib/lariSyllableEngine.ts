/**
 * Moteur de prononciation Lari LOCAL (indépendant d'ElevenLabs).
 *
 * Principe : le site possède ses propres clips audio de syllabes
 * (`public/audio/lari/syllables/`), décrits par `manifest.json`.
 * Pour un mot cliqué, on découpe le mot en syllabes, on vérifie que
 * chaque syllabe possède bien son clip, puis on joue les clips à la
 * suite dans le navigateur (Web Audio) avec de micro-fondues.
 *
 * Règles de sécurité (cf. kikongo-lari-voice-independence-guide.md) :
 * - Jamais de voix générique : si un clip manque, on le dit, on ne
 *   bricole pas une voix de remplacement.
 * - `tsh` reste une seule attaque (jamais `t` + `shi`).
 * - Une consonne seule (ex. le `k` de `kwiza`) ne devient jamais un clip.
 * - Les accents sont retirés pour la recherche de clip, mais ne
 *   remplacent pas la route « mot entier ».
 */

export type LariClip = { file: string; group: string; prompt: string };
export type LariManifest = {
  version: number;
  count: number;
  clips: Record<string, LariClip>;
};

export const SYLLABLE_BASE_URL = "/audio/lari/syllables";

/** Noyaux voyelles existant dans la grille Kilolaka (les plus longs d'abord). */
export const LARI_NUCLEI = ["ie", "io", "ia", "iu", "ue", "ui", "ua", "i", "u", "e", "o", "a"];

export type LariPlan = {
  word: string;
  syllables: string[];
  ok: boolean;
  /** Morceau du mot qu'aucune syllabe de la grille ne couvre. */
  unmapped: string | null;
};

/** Nettoie un mot pour la recherche de clips (accents, ponctuation, majuscules). */
export function normalizeLariWord(word: string): string {
  return word
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z'’]/g, " ")
    .replace(/’/g, "'")
    .trim();
}

/**
 * Déduit la liste des attaques (onsets) directement du manifeste :
 * pour chaque clip, ce qui précède le noyau voyelle est une attaque.
 * Données triées par longueur décroissante => `tsh` est testé avant
 * `t`, `sh` et `s`.
 */
export function buildOnsets(clips: Record<string, LariClip>): string[] {
  const onsets = new Set<string>();
  for (const key of Object.keys(clips)) {
    const nucleus = LARI_NUCLEI.find((n) => key.endsWith(n) && key.length > n.length);
    if (nucleus) onsets.add(key.slice(0, key.length - nucleus.length));
  }
  onsets.add(""); // syllabes sans attaque (BISIMBA : i, u, e, o, a…)
  return Array.from(onsets).filter(Boolean).sort((a, b) => b.length - a.length);
}

/**
 * Découpe un mot lari en syllabes de la grille.
 * S'arrête dès qu'une portion du mot ne correspond à aucun clip :
 * on ne devine jamais une syllabe inexistante.
 */
export function syllabifyLari(word: string, clips: Record<string, LariClip>): LariPlan {
  const onsets = buildOnsets(clips);
  const w = normalizeLariWord(word);
  const out: string[] = [];

  if (!w) return { word, syllables: out, ok: false, unmapped: null };

  let i = 0;
  while (i < w.length) {
    if (!/[a-z']/.test(w[i])) {
      i++;
      continue;
    }
    let matched: { key: string; next: number } | null = null;
    for (const onset of onsets) {
      if (onset && !w.startsWith(onset, i)) continue;
      const after = i + onset.length;
      const nucleus = LARI_NUCLEI.find((n) => w.startsWith(n, after));
      if (!nucleus) continue;
      const key = onset + nucleus;
      if (clips[key]) {
        matched = { key, next: after + nucleus.length };
        break;
      }
    }
    if (!matched) {
      return { word, syllables: out, ok: false, unmapped: w.slice(i) };
    }
    out.push(matched.key);
    i = matched.next;
  }

  return { word, syllables: out, ok: out.length > 0, unmapped: null };
}

// ---------------------------------------------------------------------------
// Chargement du manifeste + lecture des clips
// ---------------------------------------------------------------------------

let manifestPromise: Promise<LariManifest | null> | null = null;

export function loadManifest(): Promise<LariManifest | null> {
  if (!manifestPromise) {
    manifestPromise = fetch(`${SYLLABLE_BASE_URL}/manifest.json`)
      .then((r) => (r.ok ? (r.json() as Promise<LariManifest>) : null))
      .catch(() => null);
  }
  return manifestPromise;
}

/** Plan de lecture d'un mot : syllabes + URL de chaque clip nécessaire. */
export async function planLariWord(word: string): Promise<LariPlan & { urls: string[] }> {
  const manifest = await loadManifest();
  if (!manifest) return { word, syllables: [], urls: [], ok: false, unmapped: null };
  const plan = syllabifyLari(word, manifest.clips);
  const urls = plan.syllables.map((s) => `${SYLLABLE_BASE_URL}/${manifest.clips[s].file}`);
  return { ...plan, urls };
}

const bufferCache = new Map<string, AudioBuffer>();

function audioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext || (window as any).webkitAudioContext;
  if (!Ctor) return null;
  return new Ctor() as AudioContext;
}

/**
 * Retire le silence de tête et de queue d'un clip (jusqu'à ~150 ms)
 * pour que les syllabes s'enchaînent sans blanc audible.
 */
function trimSilence(buffer: AudioBuffer, threshold = 0.012, maxMs = 150): AudioBuffer {
  const sr = buffer.sampleRate;
  const limit = Math.floor((maxMs / 1000) * sr);
  const ch = buffer.getChannelData(0);
  let start = 0;
  while (start < limit && start < ch.length && Math.abs(ch[start]) < threshold) start++;
  let end = ch.length;
  const stop = Math.max(start + 1, ch.length - limit);
  while (end > stop && Math.abs(ch[end - 1]) < threshold) end--;
  if (start === 0 && end === ch.length) return buffer;
  const ctx = buffer.getChannelData(0).length ? null : null;
  void ctx;
  const out = new AudioBuffer({
    length: Math.max(1, end - start),
    numberOfChannels: buffer.numberOfChannels,
    sampleRate: sr,
  });
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    out.copyToChannel(buffer.getChannelData(c).subarray(start, end), c);
  }
  return out;
}

async function getClip(ctx: AudioContext, url: string): Promise<AudioBuffer> {
  const hit = bufferCache.get(url);
  if (hit) return hit;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`clip indisponible: ${url}`);
  const decoded = await ctx.decodeAudioData(await res.arrayBuffer());
  const trimmed = trimSilence(decoded);
  bufferCache.set(url, trimmed);
  return trimmed;
}

/**
 * Résultat d'une tentative de prononciation.
 * (Type en objet simple : le projet compile avec `strictNullChecks: false`,
 * où la distinction `ok: true | false` ne narrowing pas.)
 */
export type SpeakResult = {
  ok: boolean;
  syllables: string[];
  durationMs?: number;
  reason?: "no_audio_context" | "no_manifest" | "unmapped" | "missing_clip";
  detail?: string;
};

let currentSources: AudioBufferSourceNode[] = [];

/** Arrête la lecture en cours (bouton stop / clic sur un autre mot). */
export function stopLariSpeech() {
  for (const s of currentSources) {
    try {
      s.stop();
    } catch {
      /* déjà arrêté */
    }
  }
  currentSources = [];
}

/**
 * Prononce un mot lari avec les clips du site.
 * Retourne un résultat explicite : jamais de voix de remplacement.
 */
export async function speakLariWord(
  word: string,
  opts: { crossfadeMs?: number; gapMs?: number } = {},
): Promise<SpeakResult> {
  const plan = await planLariWord(word);
  if (!plan.ok) {
    return {
      ok: false,
      reason: plan.unmapped ? "unmapped" : "no_manifest",
      syllables: plan.syllables,
      detail: plan.unmapped ?? undefined,
    };
  }

  const ctx = audioContext();
  if (!ctx) return { ok: false, reason: "no_audio_context", syllables: plan.syllables };
  if (ctx.state === "suspended") await ctx.resume().catch(() => undefined);

  const xf = Math.max(0, (opts.crossfadeMs ?? 12) / 1000);
  const gap = Math.max(0, (opts.gapMs ?? 0) / 1000);

  let buffers: AudioBuffer[];
  try {
    buffers = await Promise.all(plan.urls.map((u) => getClip(ctx, u)));
  } catch (err) {
    ctx.close().catch(() => undefined);
    return {
      ok: false,
      reason: "missing_clip",
      syllables: plan.syllables,
      detail: err instanceof Error ? err.message : String(err),
    };
  }

  stopLariSpeech();

  let t = ctx.currentTime + 0.03;
  for (const buf of buffers) {
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    const fadeIn = Math.min(0.008, buf.duration / 2);
    const fadeOut = Math.min(0.012, buf.duration / 2);
    const end = t + buf.duration;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(1, t + fadeIn);
    gain.gain.setValueAtTime(1, Math.max(t + fadeIn, end - fadeOut));
    gain.gain.linearRampToValueAtTime(0.0001, end);
    src.connect(gain).connect(ctx.destination);
    src.start(t);
    currentSources.push(src);
    t = Math.max(t + fadeIn, end - xf) + gap;
  }

  const durationMs = Math.max(0, (t - ctx.currentTime) * 1000);
  await new Promise<void>((resolve) => {
    const check = () => {
      if (ctx.currentTime >= t) resolve();
      else setTimeout(check, 40);
    };
    check();
  });
  await ctx.close().catch(() => undefined);
  return { ok: true, syllables: plan.syllables, durationMs };
}

/** Le site peut-il prononcer ce mot avec ses propres clips ? */
export async function canSpeakLariWord(word: string): Promise<boolean> {
  const plan = await planLariWord(word);
  return plan.ok;
}
