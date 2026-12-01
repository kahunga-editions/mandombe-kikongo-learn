# Bien cadrer le glyphe de référence (page Mandombe)

## Problème constaté
Dans la carte « Glyphe de référence », le glyphe est affiché très grand dans un cadre carré fixe, avec un interligne serré. La police Mandombe dépasse vers le haut et le bas, donc le glyphe sort du cadre.

## Ce qui change
- Le glyphe sera toujours entièrement visible et centré dans son cadre, quel que soit le signe choisi.
- Le cadre restera carré et grand ; le glyphe restera le texte le plus visible de la carte.
- Rien d'autre ne change sur la page (exemple, zone de tracé, liste des signes).

## Vérification
- Capture de la page Mandombe sur plusieurs signes (dont les plus hauts) sur ordinateur et téléphone : le glyphe ne touche ni ne dépasse le bord du cadre.

## Détails techniques
- Fichier : `src/pages/MandombeScript.tsx`, bloc lignes ~542-544.
- Remplacer `leading-none` par un interligne adapté à la police (ex. `leading-[1.6]`), réduire la taille à environ `text-[88px]`, ajouter un peu de marge interne au cadre (`p-4`) et `overflow-hidden` en dernier recours, avec `w-52 h-52`.
- Ajuster la taille après capture réelle si un glyphe dépasse encore.
