// Moteur Mandombe : la grille JSON est la seule source des glyphes. Aucun glyphe n'est inventé.
export type MandombeMark = { d: string; x: number; y: number; direction: 1 | -1 };
export type MandombeGlyph = { viewBox: [number, number, number, number]; d: string; mark: MandombeMark | null };
export type MandombeGrid = { usage: string; bisimba: string[]; mazita: Record<string, MandombeGlyph> };

export type Token =
  | { type: "glyph"; key: string; text: string; start: number; end: number }
  | { type: "missing"; text: string; start: number; end: number }
  | { type: "punct"; text: string; start: number; end: number }
  | { type: "space"; text: string; start: number; end: number };

export const GLYPH_GAP = 120;
export const SPACE_GAP = 420;
export const VIEW_TOP = -1100;
export const VIEW_HEIGHT = 1700; // de -1100 à 600
export const MISSING_CHAR_WIDTH = 360;

const PUNCT = /[.,;:!?«»"()\-–—…]/;

export function normalize(text: string) {
  return text.toLowerCase().replace(/[’‘`´]/g, "'");
}

/** Validation stricte de la structure attendue du fichier de grille. */
export function validateGrid(raw: unknown): { ok: true; grid: MandombeGrid } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") return { ok: false, error: "Le fichier n'est pas un objet JSON." };
  const g = raw as Record<string, unknown>;
  if (!Array.isArray(g.bisimba) || !g.bisimba.every((v) => typeof v === "string"))
    return { ok: false, error: "« bisimba » doit être une liste de voyelles." };
  if (!g.mazita || typeof g.mazita !== "object") return { ok: false, error: "« mazita » manquant." };
  for (const [k, v] of Object.entries(g.mazita as Record<string, unknown>)) {
    const glyph = v as Record<string, unknown>;
    if (!glyph || typeof glyph.d !== "string" || !Array.isArray(glyph.viewBox) || glyph.viewBox.length !== 4)
      return { ok: false, error: `Syllabe « ${k} » : viewBox ou d invalide.` };
    if (glyph.mark != null) {
      const m = glyph.mark as Record<string, unknown>;
      if (typeof m.d !== "string" || typeof m.x !== "number" || typeof m.y !== "number")
        return { ok: false, error: `Syllabe « ${k} » : mark invalide.` };
    }
  }
  return {
    ok: true,
    grid: { usage: String(g.usage ?? ""), bisimba: g.bisimba as string[], mazita: g.mazita as MandombeGrid["mazita"] },
  };
}

export function buildKeyIndex(grid: MandombeGrid) {
  const index = new Map<string, string>(); // minuscule -> clé originale
  let maxLen = 1;
  for (const key of Object.keys(grid.mazita)) {
    const low = normalize(key);
    index.set(low, key);
    maxLen = Math.max(maxLen, low.length);
  }
  return { index, maxLen };
}

/** Segmente un mot par programmation dynamique : maximise les caractères couverts, puis préfère les syllabes longues. */
function segmentWord(word: string, offset: number, keyIndex: ReturnType<typeof buildKeyIndex>): Token[] {
  const n = word.length;
  type Cell = { covered: number; pieces: number; prev: number; key: string | null };
  const dp: (Cell | null)[] = Array(n + 1).fill(null);
  dp[0] = { covered: 0, pieces: 0, prev: -1, key: null };
  const better = (a: Cell, b: Cell | null) => !b || a.covered > b.covered || (a.covered === b.covered && a.pieces < b.pieces);
  for (let i = 0; i < n; i++) {
    const cur = dp[i];
    if (!cur) continue;
    for (let L = Math.min(keyIndex.maxLen, n - i); L >= 1; L--) {
      const key = keyIndex.index.get(word.slice(i, i + L));
      if (key) {
        const cand = { covered: cur.covered + L, pieces: cur.pieces + 1, prev: i, key };
        if (better(cand, dp[i + L])) dp[i + L] = cand;
      }
    }
    const skip = { covered: cur.covered, pieces: cur.pieces + 1, prev: i, key: null };
    if (better(skip, dp[i + 1])) dp[i + 1] = skip;
  }
  const out: Token[] = [];
  let j = n;
  while (j > 0) {
    const c = dp[j]!;
    const text = word.slice(c.prev, j);
    const start = offset + c.prev;
    if (c.key) out.unshift({ type: "glyph", key: c.key, text, start, end: offset + j });
    else {
      const type = PUNCT.test(text) ? "punct" : "missing";
      const first = out[0];
      if (first && first.type === type) {
        first.text = text + first.text;
        first.start = start;
      } else out.unshift({ type, text, start, end: offset + j });
    }
    j = c.prev;
  }
  return out;
}

export function tokenize(source: string, grid: MandombeGrid): Token[] {
  const keyIndex = buildKeyIndex(grid);
  const norm = normalize(source);
  const tokens: Token[] = [];
  const re = /(\s+)|([^\s]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(norm))) {
    if (m[1]) tokens.push({ type: "space", text: m[1], start: m.index, end: m.index + m[1].length });
    else tokens.push(...segmentWord(m[2], m.index, keyIndex));
  }
  return tokens;
}

export function missingList(tokens: Token[]) {
  const counts = new Map<string, number>();
  for (const t of tokens) if (t.type === "missing") counts.set(t.text, (counts.get(t.text) ?? 0) + 1);
  return [...counts.entries()].map(([text, count]) => ({ text, count }));
}

export type Placed =
  | { kind: "glyph"; token: Token; glyph: MandombeGlyph; x: number; width: number }
  | { kind: "text"; token: Token; x: number; width: number; missing: boolean }
  | { kind: "space"; token: Token; x: number; width: number };

/** Mise en page sur une ligne de base commune (y = 0), sans mise à l'échelle par glyphe. */
export function layout(tokens: Token[], grid: MandombeGrid) {
  const placed: Placed[] = [];
  let x = 0;
  for (const token of tokens) {
    if (token.type === "glyph") {
      const glyph = grid.mazita[token.key];
      const width = glyph.viewBox[2];
      placed.push({ kind: "glyph", token, glyph, x, width });
      x += width + GLYPH_GAP;
    } else if (token.type === "space") {
      placed.push({ kind: "space", token, x, width: SPACE_GAP });
      x += SPACE_GAP;
    } else {
      const width = token.text.length * MISSING_CHAR_WIDTH;
      placed.push({ kind: "text", token, x, width, missing: token.type === "missing" });
      x += width + GLYPH_GAP;
    }
  }
  return { placed, width: Math.max(x - GLYPH_GAP, 1) };
}

/** Clavier : lignes par consonne, colonnes dans l'ordre de « bisimba ». */
export function keyboardRows(grid: MandombeGrid) {
  const vowels = [...grid.bisimba].sort((a, b) => b.length - a.length);
  const rows = new Map<string, Record<string, string>>();
  const others: string[] = [];
  for (const key of Object.keys(grid.mazita)) {
    const low = normalize(key);
    const v = vowels.find((vw) => low.endsWith(normalize(vw)));
    if (!v) {
      others.push(key);
      continue;
    }
    const cons = key.slice(0, key.length - v.length) || "∅";
    const row = rows.get(cons) ?? {};
    row[v] = key;
    rows.set(cons, row);
  }
  return { rows: [...rows.entries()].sort(([a], [b]) => a.localeCompare(b)), others };
}

/** Dessin canvas identique à l'aperçu SVG (Path2D). */
export function drawMandombe(
  ctx: CanvasRenderingContext2D,
  tokens: Token[],
  grid: MandombeGrid,
  opts: { cx: number; baselineY: number; height: number; color: string; missingColor?: string; maxWidth: number },
) {
  const { placed, width } = layout(tokens, grid);
  let scale = opts.height / VIEW_HEIGHT;
  if (width * scale > opts.maxWidth) scale = opts.maxWidth / width;
  ctx.save();
  ctx.translate(opts.cx - (width * scale) / 2, opts.baselineY);
  ctx.scale(scale, scale);
  for (const p of placed) {
    if (p.kind === "glyph") {
      ctx.save();
      ctx.translate(p.x - p.glyph.viewBox[0], 0);
      ctx.fillStyle = opts.color;
      ctx.fill(new Path2D(p.glyph.d));
      if (p.glyph.mark) {
        ctx.translate(p.glyph.mark.x, p.glyph.mark.y);
        ctx.scale(1, p.glyph.mark.direction);
        ctx.fill(new Path2D(p.glyph.mark.d));
      }
      ctx.restore();
    } else if (p.kind === "text") {
      ctx.fillStyle = p.missing ? (opts.missingColor ?? "#f59e0b") : opts.color;
      ctx.font = `600 600px sans-serif`;
      ctx.fillText(p.token.text, p.x, 0);
    }
  }
  ctx.restore();
}
