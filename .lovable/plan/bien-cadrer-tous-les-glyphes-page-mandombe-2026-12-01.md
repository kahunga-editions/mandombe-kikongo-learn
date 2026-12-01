# Bien cadrer tous les glyphes (page Mandombe)

## Problème constaté
Dans la carte « Glyphe de référence », le glyphe est affiché très grand dans un cadre carré fixe, avec un interligne serré. La police Mandombe dépasse vers le haut et le bas, donc le glyphe sort du cadre.

## Ce qui change
- Le glyphe sera toujours entièrement visible et centré dans son cadre, quel que soit le signe choisi.
- Le cadre restera carré et grand ; le glyphe restera le texte le plus visible de la carte.
- Rien d'autre ne change sur la page (exemple, zone de tracé, liste des signes).

## Tous les glyphes de la page
- Titre Mandombe en haut, boutons de la liste des signes, glyphe de référence, mot d'exemple, cartes d'exemples en bas : chaque glyphe a sa propre ligne, assez d'espace en haut et en bas, et reste dans sa case.

## Vérification
- Capture de la page Mandombe sur plusieurs signes (dont les plus hauts) sur ordinateur et téléphone : le glyphe ne touche ni ne dépasse le bord du cadre.

## Détails techniques
- Fichier : `src/pages/MandombeScript.tsx`, bloc lignes ~542-544.
- Remplacer `leading-none` par un interligne adapté à la police (ex. `leading-[1.6]`), réduire la taille à environ `text-[88px]`, ajouter un peu de marge interne au cadre (`p-4`) et `overflow-hidden` en dernier recours, avec `w-52 h-52`.
- Autres lignes : 451, 531, 554, 588 — remplacer `leading-none`/interligne par défaut par un interligne large (~1.6–1.8), hauteur minimale des boutons de signes augmentée, pas de recouvrement avec le latin.
- Ajuster la taille après capture réelle si un glyphe dépasse encore.

---

# Voix lari stable à partir de votre tableau

## Constaté
- Le tableau contient 138 phrases lari avec français, anglais et un lien « écouter » vers un enregistrement (fichier MP3 téléchargeable, vérifié sur le premier).
- La voix Gz9w9RNGNUZjVYbvzXY7 est déjà la voix par défaut du site. Le blocage venait de la facturation ElevenLabs.

## Ce qui change
1. Les 138 enregistrements sont copiés une fois pour toutes dans le stockage du site, sans dépendre de Google Drive ni d'ElevenLabs.
2. Quand on clique sur le son d'une de ces phrases (dictionnaire, traducteur, leçons), c'est cet enregistrement qui joue, en priorité.
3. Ces phrases servent de modèle de prononciation : quand ElevenLabs refonctionne, les syllabes du site sont générées une seule fois avec la voix Gz9w9RNGNUZjVYbvzXY7, en vérifiant à l'écoute qu'elles sonnent comme vos enregistrements, puis gardées sur le site.
4. Aucune voix de remplacement : si un son manque, le site le dit.

## Limite
- Je ne peux pas « écouter » au sens humain ; je peux comparer la prononciation par analyse audio. La validation finale à l'oreille reste la vôtre.
- La génération des syllabes attend que le compte ElevenLabs soit réglé.

## Détails techniques
- Script `scripts/import-sheet-audio.ts` : lit le tableau (connecteur Sheets), télécharge chaque MP3 via `drive.google.com/uc?export=download&id=…`, l'envoie dans le bucket du cache audio sous la même clé que `tts-lari-cached` (texte normalisé + voix Gz9w9RNGNUZjVYbvzXY7), plus un manifeste JSON (lari, fr, en, fichier).
- Ainsi `MandombeSpeaker` trouve ces fichiers à l'étape « enregistrement du mot entier », avant le moteur syllabique.
- Phrases du tableau aussi ajoutées à `translation_corrections` si absentes (texte exact du tableau, sans correction).
