import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { lessons } from "../src/data/lessons";
import { survivalVerbs } from "../src/data/survivalVerbs";
import { conjugationSeries } from "../src/data/conjugationSeries";
import { normalizeVoiceText } from "../src/lib/mbutaVoice";

// Static corpus inventory; dynamic translator/Professor replies are unbounded.
const dictionary = JSON.parse(readFileSync("data/dictionary-entries.json", "utf8"));
const sources = JSON.parse(readFileSync("scripts/lari-recording-sources.json", "utf8"));
const catalogue = JSON.parse(readFileSync("public/audio/mbuta/manifest.json", "utf8"));
const corpus = new Map<string, { lang: string; text: string; locations: Set<string> }>();
const languageFields: Record<string, string> = {
  lari: "lari", french: "fr", english: "en", portuguese: "pt", fr: "fr", en: "en", pt: "pt",
};

function collect(value: unknown, location: string) {
  if (Array.isArray(value)) { value.forEach((item) => collect(item, location)); return; }
  if (!value || typeof value !== "object") return;
  for (const [field, text] of Object.entries(value)) {
    const lang = languageFields[field];
    if (lang && typeof text === "string" && text.trim()) {
      const key = `${lang}:${normalizeVoiceText(text)}`;
      const entry = corpus.get(key) ?? { lang, text, locations: new Set<string>() };
      entry.locations.add(location);
      corpus.set(key, entry);
    } else if (typeof text === "object") collect(text, location);
  }
}
collect(dictionary, "dictionary");
collect(lessons, "lessons");
collect(survivalVerbs, "conjugations");
collect(conjugationSeries, "conjugation series");

const installed = new Set<string>(catalogue.entries.map((e: { lang: string; text: string }) => `${e.lang}:${normalizeVoiceText(e.text)}`));
const referenced = new Set(Object.keys(sources).map((s) => `lari:${normalizeVoiceText(s)}`));
const missing = Array.from(corpus.entries()).filter(([key]) => !installed.has(key));
const counts: Record<string, { texts: number; installed: number; sourceAvailable: number }> = {};
for (const [key, entry] of corpus) {
  counts[entry.lang] ??= { texts: 0, installed: 0, sourceAvailable: 0 };
  counts[entry.lang].texts++;
  if (installed.has(key)) counts[entry.lang].installed++;
  if (referenced.has(key)) counts[entry.lang].sourceAvailable++;
}
mkdirSync("reports", { recursive: true });
const quote = (value: string) => `"${value.replace(/"/g, '""')}"`;
writeFileSync("reports/mbuta-audio-missing-sources.csv", "language,text,locations,pronunciation_reference_available\n" +
  missing.map(([key, e]) => [e.lang, e.text, Array.from(e.locations).join("; "), referenced.has(key) ? "yes" : "no"].map(quote).join(",")).join("\n") + "\n");
writeFileSync("reports/mbuta-audio-coverage.md", `# Mbuta Matondo audio coverage\n\n` +
  `Scope: static dictionary, lessons and conjugation corpus. These are unique text fields, not counts of existing audio files.\n\n` +
  `| Language | Static texts | Converted audio installed | Source mapping available |\n|---|---:|---:|---:|\n` +
  Object.entries(counts).map(([lang, c]) => `| ${lang} | ${c.texts} | ${c.installed} | ${c.sourceAvailable} |`).join("\n") +
  `\n\nCatalogue contains ${catalogue.entries.length} converted recordings in total. Human sources are never served.\n\n` +
  `Seed-VC is speech-to-speech conversion, not a text-to-speech engine. Unrecorded words and dynamic Professor/translator replies need pronunciation recordings or an independently hosted, validated Lari TTS model. The existing reference audio does not cover all dictionary terms or all translation languages. No commercial TTS requests are made by the application.\n\n` +
  `Missing static texts are listed in mbuta-audio-missing-sources.csv. A matching source mapping is not pronunciation verification: duplicate recordings mapped to different phrases are withheld pending review.\n`);
console.log(JSON.stringify({ catalogueRecordings: catalogue.entries.length, staticCorpus: counts, missingTexts: missing.length }, null, 2));