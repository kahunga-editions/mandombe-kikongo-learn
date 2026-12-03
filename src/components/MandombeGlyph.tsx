import grid from "@/data/mandombe-grid.json";
import { VIEW_HEIGHT, VIEW_TOP, type MandombeGrid } from "@/lib/mandombeGrid";

const completeGrid = grid as unknown as MandombeGrid;

type MandombeGlyphProps = {
  glyph: string;
  size?: number;
  className?: string;
};

/** Affiche le tracé vectoriel codifié, sans dépendre des glyphes présents dans la police. */
const MandombeGlyph = ({ glyph, size = 40, className = "" }: MandombeGlyphProps) => {
  const item = completeGrid.mazita[glyph.toLowerCase()];
  if (!item) {
    return (
      <span
        className={`font-mandombe leading-none inline-block ${className}`}
        style={{ fontSize: size, transform: "translateY(-1.08em)" }}
        aria-label={glyph}
      >
        {glyph}
      </span>
    );
  }

  const [x, , width] = item.viewBox;
  const svgWidth = ((width + 120) / VIEW_HEIGHT) * size;
  return (
    <svg
      viewBox={`${x - 60} ${VIEW_TOP} ${width + 120} ${VIEW_HEIGHT}`}
      width={svgWidth}
      height={size}
      className={`max-w-full shrink-0 ${className}`}
      fill="currentColor"
      role="img"
      aria-label={glyph}
    >
      <path d={item.d} />
      {item.mark && (
        <path
          d={item.mark.d}
          transform={`translate(${item.mark.x} ${item.mark.y}) scale(1 ${item.mark.direction})`}
        />
      )}
    </svg>
  );
};

export default MandombeGlyph;
