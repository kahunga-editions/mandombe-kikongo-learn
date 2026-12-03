import { describe, expect, it } from "vitest";
import entries from "../../data/dictionary-entries.json";

const normalized = (value: string) => value.toLowerCase().replace(/[.?]/g, "").trim();
const find = (lari: string) => entries.find((entry) => normalized(entry.lari) === normalized(lari));

describe("Ajouts validés du 3 décembre 2026", () => {
  it("corrige la coquille du proverbe en weka muivi", () => {
    expect(find("Wa zeba na muivi nge mpe weka muivi")?.fr).toContain("tu deviens voleur");
    expect(entries.some((entry) => entry.lari.toLowerCase().includes("weka movie"))).toBe(false);
  });

  it("enrichit fuki avec opiniâtreté sans créer de doublon", () => {
    const matches = entries.filter((entry) => normalized(entry.lari) === "fuki");
    expect(matches).toHaveLength(1);
    expect(matches[0].fr).toContain("opiniâtreté");
  });

  it("conserve les deux formes du frelon et leurs sens", () => {
    const entry = find("Fungununu | Mafungununu");
    expect(entry?.fr).toBe("Frelon sylvestre | Frelons sylvestres");
    expect(entry?.note).toContain("mafungununu");
  });

  it("relie les synonymes errer sans dupliquer yakamba", () => {
    expect(find("Muendobuna")?.note).toContain("yakamba");
    expect(find("Yakamba")?.note).toContain("muendobuna");
  });
});
