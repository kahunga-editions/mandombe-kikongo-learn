import { describe, expect, it } from "vitest";
import grid from "@/data/mandombe-grid.json";
import { tokenize, validateGrid, type MandombeGrid } from "@/lib/mandombeGrid";

describe("Grille Mandombe complète", () => {
  it("contient exactement les 341 glyphes vectoriels codifiés", () => {
    const result = validateGrid(grid);
    expect(result.ok).toBe(true);
    expect(Object.keys(grid.mazita)).toHaveLength(341);
  });

  it("utilise les tracés de la grille sans fabriquer de glyphe manquant", () => {
    const tokens = tokenize("bikola", grid as unknown as MandombeGrid);
    expect(tokens.filter((token) => token.type === "glyph").map((token) => token.key)).toEqual(["bi", "ko", "la"]);
    expect(tokens.some((token) => token.type === "missing")).toBe(false);
  });
});
