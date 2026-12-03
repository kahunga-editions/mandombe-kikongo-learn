# Roadmap

## En cours
- [ ] Integrer le document valide au dictionnaire, au traducteur et au corpus Mbuta Matondo, avec synonymes et sans doublons ; corriger `weka movie` en `weka muivi`.
- [ ] Reinstaller Seed-VC, recuperer les 132 sources Google accessibles et les enregistrements prives du studio, puis corriger la sauvegarde WAV sans TorchCodec.
- [ ] Convertir les 101 mots du studio en voix Mbuta Matondo et deposer des echantillons dans Files ; aucune voix humaine publiee.
- [ ] Reconstruire les phrases du traducteur avec la version D approuvee, puis faire valider des echantillons avant toute installation sur le site.
- [ ] Integrer la grille vectorielle complete de 341 glyphes a la page Mandombe et a la grille Kilolaka.
- [ ] Produire une premiere video verticale Mandombe + voix Mbuta Matondo dans Files apres disponibilite d'un extrait audio valide.

## En attente de l'autrice
- [ ] Approuver les nouveaux echantillons audio avant leur publication sur le site.
- [ ] Partager les 6 enregistrements Google prives ou supprimes.
- [ ] Preciser si l'enregistrement `kintinu` contient `kintu`, `bintu`, ou les deux ; il reste exclu du traitement.
- [ ] Arbitrer `reports/formes-a-arbitrer.md`, `reports/dictionnaire-formes-a-arbitrer.md` et `Kue na dingi`.
- [ ] Fournir la cle de signature Stripe pour le test de synchronisation Premium, seulement si Stripe est reactive.

## Regles permanentes
- Aucun document ODT/PDF regenere sans demande explicite.
- `data/dictionary-entries.json` est la seule source de verite du dictionnaire papier ; `scripts/dictionary_guards.py` doit rester vert.
- Aucun enregistrement humain dans les fichiers publics ; seuls les fichiers convertis et approuves peuvent etre installes.
- Aucun audio nouveau installe sur le site avant validation explicite des echantillons.
