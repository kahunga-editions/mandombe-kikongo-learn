/**
 * Contraintes du moteur de prononciation Lari local
 * (kikongo-lari-voice-independence-guide.md, §6 « Fixes required first »).
 *
 * - `tsh` est une seule attaque, jamais `t` + `shi`.
 * - Une consonne seule (le `k` de `kwiza`) ne devient jamais un clip :
 *   le mot est déclaré non prononçable au lieu d'être bricolé.
 * - Les accents et la ponctuation ne bloquent pas la recherche de clips.
 * - Le manifeste couvre exactement les 353 cellules de la grille Kilolaka.
 */
import { describe, it, expect } from "vitest";
import manifest from "../../public/audio/lari/syllables/manifest.json";
import {
  syllabifyLari,
  buildOnsets,
  normalizeLariWord,
  LARI_NUCLEI,
  type LariClip,
} from "@/lib/lariSyllableEngine";

const clips = manifest.clips as Record<string, LariClip>;

describe("Manifeste des syllabes Lari", () => {
  it("contient les 353 cellules de la grille Kilolaka", () => {
    expect(Object.keys(clips).length).toBe(353);
    expect(manifest.count).toBe(353);
  });

  it("chaque clip pointe vers un fichier .mp3 unique", () => {
    const files = Object.values(clips).map((c) => c.file);
    expect(new Set(files).size).toBe(files.length);
    for (const f of files) expect(f).toMatch(/^\d+_[A-Za-z'_.-]+\.mp3$/);
  });

  it("les nasales n'k sont présentes avec un nom de fichier sans apostrophe", () => {
    expect(clips["n'ki"].file).toBe("258_nk-ntentia_i.mp3");
    expect(clips["n'ka"].file).toBe("262_nk-ntentia_a.mp3");
  });
});

describe("Découpage syllabique", () => {
  const onsets = buildOnsets(clips);

  it("tsh est une attaque unique, jamais t + sh", () => {
    expect(onsets).toContain("tsh");
    expect(syllabifyLari("tshi", clips).syllables).toEqual(["tshi"]);
    expect(syllabifyLari("tshibuka", clips).syllables).toEqual(["tshi", "bu", "ka"]);
  });

  it("préserve les attaques prénasalisées", () => {
    expect(syllabifyLari("mbote", clips).syllables).toEqual(["mbo", "te"]);
    expect(syllabifyLari("ntu", clips).syllables).toEqual(["ntu"]);
    expect(syllabifyLari("nkenge", clips).syllables).toEqual(["nke", "nge"]);
    expect(syllabifyLari("nzambi", clips).syllables).toEqual(["nza", "mbi"]);
  });

  it("refuse une consonne seule au lieu d'inventer un clip", () => {
    const plan = syllabifyLari("kwiza", clips);
    expect(plan.ok).toBe(false);
    expect(plan.unmapped).toBe("kwiza");
    expect(plan.syllables).toEqual([]);
  });

  it("neutralise accents et ponctuation avant la recherche de clips", () => {
    expect(normalizeLariWord("Mbóté !")).toBe("mbote");
    expect(syllabifyLari("Mbóté !", clips).ok).toBe(true);
    expect(syllabifyLari("Zaba.", clips).syllables).toEqual(["za", "ba"]);
  });

  it("les noyaux sont ceux de la grille, sans voyelle longue inventée", () => {
    expect(LARI_NUCLEI).toContain("ie");
    expect(LARI_NUCLEI).not.toContain("ai");
    expect(clips["aa"]).toBeUndefined();
  });
});
