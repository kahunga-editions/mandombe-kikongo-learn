import grid from "@/data/mandombe-grid.json";
import { layout, tokenize, VIEW_HEIGHT, VIEW_TOP, type MandombeGrid, type Token } from "@/lib/mandombeGrid";

const completeGrid = grid as unknown as MandombeGrid;

type MandombeTextProps = {
  /** Texte Mandombe deja nettoye (lettres et espaces uniquement). */
  text: string;
  /** Hauteur d'une ligne de glyphes, en pixels. */
  size?: number;
  className?: string;
  /** Classes de la police, utilisees quand la grille ne couvre pas tout le texte. */
  fallbackClassName?: string;
};

/** Vrai quand chaque syllabe du texte existe dans la grille codifiee. */
export const isFullyInGrid = (text: string): boolean => {
  const tokens = tokenize(text, completeGrid);
  return tokens.some((t) => t.type === "glyph") && tokens.every((t) => t.type === "glyph" || t.type === "space");
};

const splitWords = (tokens: Token[]): Token[][] => {
  const words: Token[][] = [];
  let current: Token[] = [];
  for (const token of tokens) {
    if (token.type === "space") {
      if (current.length) words.push(current);
      current = [];
    } else current.push(token);
  }
  if (current.length) words.push(current);
  return words;
};

/**
 * Affiche un mot ou une phrase avec les traces vectoriels de la grille.
 * Si une seule syllabe manque dans la grille, tout le texte reste rendu par la police :
 * on ne melange jamais traces vectoriels et lettres latines residuelles.
 */
const MandombeText = ({ text, size = 44, className = "", fallbackClassName = "" }: MandombeTextProps) => {
  if (!isFullyInGrid(text)) {
    return <span className={`font-mandombe ${fallbackClassName} ${className}`}>{text}</span>;
  }

  const scale = size / VIEW_HEIGHT;
  const words = splitWords(tokenize(text, completeGrid));
  return (
    <span
      className={`inline-flex flex-wrap items-end ${className}`}
      style={{ columnGap: size * 0.3, rowGap: size * 0.25 }}
      role="img"
      aria-label={text}
    >
      {words.map((word, index) => {
        const { placed, width } = layout(word, completeGrid);
        return (
          <svg
            key={`${index}-${word[0].start}`}
            viewBox={`0 ${VIEW_TOP} ${width} ${VIEW_HEIGHT}`}
            width={width * scale}
            height={size}
            className="max-w-full shrink-0"
            fill="currentColor"
            aria-hidden="true"
          >
            {placed.map((item, i) =>
              item.kind === "glyph" ? (
                <g key={i} transform={`translate(${item.x - item.glyph.viewBox[0]} 0)`}>
                  <path d={item.glyph.d} />
                  {item.glyph.mark && (
                    <path
                      d={item.glyph.mark.d}
                      transform={`translate(${item.glyph.mark.x} ${item.glyph.mark.y}) scale(1 ${item.glyph.mark.direction})`}
                    />
                  )}
                </g>
              ) : null,
            )}
          </svg>
        );
      })}
    </span>
  );
};

export default MandombeText;
