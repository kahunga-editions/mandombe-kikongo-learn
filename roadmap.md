# Roadmap

## En cours
- [x] Reconstruire 10 phrases manquantes du traducteur a partir des enregistrements (mots entiers, sinon syllabes) — scripts/lari-rebuild
- [ ] Conversion des 10 phrases en voix Mbuta Matondo et depot dans Files — en cours
- [ ] Ecoute et validation par l'autrice avant tout remplacement sur le site ; 203 mots a enregistrer (words-to-record.csv)
- [x] Etendre la collection convertie Mbuta Matondo a tous les lecteurs du site ; retirer les appels TTS commerciaux et les voix sources publiques ; tests et lecture connectee verifies
- [ ] Completer la couverture vocale du dictionnaire, des lecons, des traductions et du Professeur — attend les references de prononciation manquantes ou un moteur TTS Lari valide et independant
- [x] Corriger les chemins des sources de conversion Mbuta Matondo et verifier une conversion reelle
- [ ] Terminer les trois lots de conversion des 136 sources en voix Mbuta Matondo — traitements en cours
- [ ] Installer tous les fichiers convertis permanents — installation partielle verifiee ; attend la fin des conversions
- [x] Cadrer tous les glyphes de la page Mandombe (référence, boutons, exemples)
- [x] Copier sur le site les enregistrements du tableau (131 sur 137) et les jouer en priorité
- [ ] 6 enregistrements du tableau non copiés (fichiers Drive privés ou supprimés) — attend leur partage public
- [x] Préparer le guide d'indépendance vocale et la checklist des 353 syllabes
- [x] Installer le moteur de voix local : manifeste des 353 clips, découpeur syllabique, lecture dans le navigateur
- [ ] Deposer les 353 clips syllabiques en voix Mbuta Matondo — attend des references de prononciation pour chaque cellule manquante ; aucune syllabe fabriquee
- [ ] Faire entendre les mots du dictionnaire avec la voix du site, sans appel ElevenLabs — après dépôt des clips
- [x] Retirer les boutons d'abonnement et désactiver toute nouvelle souscription mensuelle ; conserver uniquement PayPal à 37 EUR à vie
- [x] Retrouver la vraie page PayPal Developer et guider vers le Client ID sans schéma inventé
- [x] Ajouter le paiement PayPal unique de 37 EUR avec accès Premium à vie après confirmation du paiement
- [x] Vérifier les possibilités sans accès Stripe : aucun accès ni récupération de clé documenté pour la connexion actuelle
- [x] Indiquer où trouver le Client ID PayPal et distinguer test et paiements réels
- [ ] Tester la synchronisation Stripe → Premium de bout en bout — bloqué par l'absence de clé de signature
- [ ] Enregistrer la clé de signature du point Stripe créé en test — bloqué par l'absence d'accès au compte Stripe
- [x] Réparer l'ouverture du paiement Premium et vérifier le parcours connecté sans débit
- [x] Vérifier sur mobile que le Mandombe ne déborde ni ne chevauche la transcription dans Conjugaisons
- [x] Clarifier l'état vide de Conjugaisons quand aucun verbe ne correspond à la recherche
- [x] Restaurer `mbenji` / `benji` en Mandombe pour le passé de `Banza`, sans modifier la transcription `mbendji` / `bendji`
- [x] Corriger `ndjokele` : Mandombe `nzokele`, transcription et prononciation `ndjokele`
- [x] Partager uniquement le corpus de conjugaisons avec le traducteur et Mbuta Matondo
- [x] Étendre l'audit Mandombe aux données de conjugaison et vérifier les rendus
- [x] Simplifier l'accueil de Conjugaisons : recherche seule avant saisie
- [x] Retirer de Conjugaisons les phrases et mentions provenant du traducteur
- [x] Stabiliser la taille et l'espacement Mandombe dans les résultats de conjugaison
- [x] Ajouter les six formes attestees de « pouvoir commencer » aux conjugaisons
- [x] Afficher immédiatement les lignes de conjugaison correspondant à la recherche, avec Mandombe, latin et traduction
- [x] Retirer les formes fabriquees `Kue ka?` et `Kue lu?` (dictionnaire, lecons, traducteur)
- [x] Corriger les sens de `Kue ba?`, `Kue ba ka?`, `Kue ba kotela ka?` et de la serie `Nzo mikanda … kue ye(na)?`
- [x] Produire `reports/formes-a-arbitrer.md` : liste des formes susceptibles d'avoir ete derivees par analogie
- [x] Skill `lari-corpus-only` : interdiction d'inventer ou de conjuguer par analogie
- [ ] Arbitrage par l'autrice du rapport `reports/formes-a-arbitrer.md`, puis retraits
- [ ] Statuer sur `Kue na dingi` (« C'est silencieux ») — non rattachee au corpus

## Regles permanentes
- Aucun document ODT/PDF regenere sans demande explicite.
- `data/dictionary-entries.json` est la seule source de verite ; `scripts/dictionary_guards.py` doit rester vert.
- [x] Etiquetage de provenance abandonne (2026-09-05) : champ `provenance` retire, garde-fou supprime, artefacts effaces.
- [ ] Arbitrage par l'autrice des 12 series de `reports/dictionnaire-formes-a-arbitrer.md` (formes derivees par analogie)

