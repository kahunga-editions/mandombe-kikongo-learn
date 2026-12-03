import grid from "@/data/mandombe-grid.json";
import MandombeGlyph from "@/components/MandombeGlyph";
import type { MandombeGrid } from "@/lib/mandombeGrid";

const completeGrid = grid as unknown as MandombeGrid;
const names = Object.keys(completeGrid.mazita);

const MandombeGridCatalog = () => (
  <div className="w-full">
    <p className="text-sm text-muted-foreground text-center mb-5">
      Grille vectorielle complète — {names.length} glyphes codifiés
    </p>
    <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9 gap-2">
      {names.map((name) => (
        <div
          key={name}
          className="min-w-0 h-24 rounded-lg border border-gold/20 bg-cream/5 flex flex-col items-center justify-center gap-2 text-gold"
        >
          <MandombeGlyph glyph={name} size={44} />
          <span className="text-xs font-semibold text-cream/80">{name}</span>
        </div>
      ))}
    </div>
  </div>
);

export default MandombeGridCatalog;
