#!/usr/bin/env python3
"""Integre le document valide par l'autrice, sans fabriquer de formes Lari."""
import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CANONICAL = ROOT / "data/dictionary-entries.json"
SHARED = ROOT / "supabase/functions/_shared/dictionary.json"

# lari, francais, anglais, note, source francaise exacte pour le traducteur
ROWS = [
    ("Sa mayela", "Fais attention", "Be careful ; pay attention", "", "fais attention"),
    ("Abe yandi ni na?", "Qui est-il au juste ?", "Who is he exactly?", "", "qui est-il au juste ?"),
    ("Dzaluka", "Se défaire", "To undo ; to take apart", "", "se défaire"),
    ("Fukana", "Se précipiter ; se ruer vers", "To rush ; to charge towards", "Sens rapprochés : fukanana, bulumukina.", "se précipiter, se ruer vers"),
    ("Fuki", "Ténacité ; diligence ; persévérance ; opiniâtreté", "Tenacity ; diligence ; perseverance ; stubbornness", "", "ténacité, opiniâtreté"),
    ("Fukanana", "Se ruer sur ; se précipiter ; se jeter sur", "To rush at ; to pounce on", "Sens rapprochés : fukana, bulumukina.", "se ruer sur, se précipiter, se jeter sur"),
    ("Bulumukina", "Tituber ; tâtonner ; se précipiter sur en grand nombre", "To stagger ; to grope ; to rush at in large numbers", "Sens rapprochés : fukana, fukanana.", "se précipiter sur en grand nombre"),
    ("Fukidika", "Cabanon de fortune ; habitation temporaire ; bâtir un abri de fortune", "Makeshift shelter ; temporary dwelling ; to build a makeshift shelter", "Nom et verbe homographes réunis pour éviter un doublon.", "cabanon de fortune, habitation temporaire"),
    ("Fukusa", "Pré-cuisson", "Parboiling ; pre-cooking", "Famille : fukusu, Bikola bia fukusu.", "pré-cuisson"),
    ("Fukusu", "Précuit ; blanchi", "Parboiled ; blanched", "Famille : fukusa, Bikola bia fukusu.", "précuit, blanchi"),
    ("Bikola bia fukusu", "Les légumes cuits à l'eau", "Vegetables boiled in water", "Famille : fukusa, fukusu.", "les légumes cuits à l'eau"),
    ("Fukulu", "Convoitise ; le fait de mourir d'envie", "Covetousness ; intense envy", "", "convoitise, le fait de mourir d'envie"),
    ("Funda dia bantu", "Mille personnes", "One thousand people", "", "mille personnes"),
    ("Kalu", "Train ; bus ; transformé", "Train ; bus ; transformed", "", "transformé"),
    ("Funta", "Être en trop ; déborder", "To be in excess ; to overflow", "Synonyme : bungula.", "être en trop, déborder"),
    ("Bungula", "Abonder ; augmenter ; être en trop", "To abound ; to increase ; to be in excess", "Synonyme : funta.", "être en trop"),
    ("Funtika", "Cumuler ; accumuler ; stocker ; faire un stock", "To accumulate ; to stockpile ; to stock", "", "cumuler; accumuler, stocker, faire un stock"),
    ("Fungununu | Mafungununu", "Frelon sylvestre | Frelons sylvestres", "Forest hornet | Forest hornets", "Pluriel : mafungununu.", "frelon sylvestre"),
    ("Fungusa", "Confesser ; faire avouer ; interroger", "To confess ; to make confess ; to question", "", "confesser, faire avouer, interroger"),
    ("Tempola", "Se multiplier", "To multiply ; to reproduce", "Sens rapprochés : fungumuna, fungumusa.", "se multiplier"),
    ("Fungumuna", "Mettre bas ; se multiplier", "To give birth (animals) ; to multiply", "Sens rapprochés : tempola, fungumusa.", "mettre bas, se multiplier"),
    ("Fungumusa", "Faire mettre bas", "To make an animal give birth", "Sens rapprochés : fungumuna, tempola.", "faire mettre bas"),
    ("Muendobuna", "Errer ; vagabonder", "To wander ; to roam", "Synonyme : yakamba.", "errer, vagabonder"),
    ("Yakamba", "Vagabonder ; rôder ; errer", "To roam ; to wander", "Synonyme : muendobuna.", "errer"),
    ("Muenge | Mienge", "Fleur mâle du palmier utilisée pour assaisonner", "Male palm flower used for seasoning", "Pluriel : mienge.", "fleur mâle du palmier utilisée pour assaisonner"),
    ("Muesa", "Montrer", "To show", "", "montrer"),
    ("Mueta", "Illuminer ; clignoter", "To illuminate ; to blink", "", "clignoter"),
    ("Muidila", "Bras de rivière ; affluent", "River arm ; tributary", "Pluriel : midila.", "bras de la rivière"),
    ("Ku tuka muishi ka ku talu ko", "On ne regarde pas d'où vient la fumée", "One does not look at where the smoke comes from", "Proverbe.", "on ne regarde pas d'où vient la fumée"),
    ("Muina", "Lance ; harpon ; voir ; trouver", "Spear ; harpoon ; to see ; to find", "Deux sens distincts.", "harpon, lance"),
    ("Muina nsayi", "Être content ; être heureux", "To be content ; to be happy", "", "être content, être heureux"),
    ("Muina mpasi", "Être en peine ; souffrir", "To be in pain ; to suffer", "Graphie existante conservée : mpasi.", "être en peine, souffrir"),
    ("Muini muini teka, bala ba ya ngumbi ba fuidi mu tshoji", "Soleil, soleil brille, les petits de la perdrix souffrent du froid", "Sun, sun shine, the partridge chicks suffer from the cold", "Proverbe.", "soleil, soleil brille, les petits de la perdrix souffrent du froid"),
    ("Muisu mpasi", "Martyre", "Martyrdom", "", "martyre"),
    ("Muivi ka ba mbakila aka mu lutambi ko", "Ce n'est pas par son empreinte qu'on attrape le voleur", "A thief is not caught by his footprint", "Proverbe.", "ce n'est pas par son empreinte qu'on attrape le voleur"),
    ("Wa zeba na muivi nge mpe weka muivi", "Si tu te promènes avec un voleur, toi aussi tu deviens voleur", "If you walk with a thief, you also become a thief", "Proverbe. Coquille source corrigée : weka muivi.", "si tu te promènes avec un voleur, toi aussi tu deviens voleur"),
    ("Muivi mu lukalu", "Le voleur n'avoue jamais", "A thief never confesses", "Proverbe.", "le voleur n'avoue jamais"),
    ("Muyibi", "Voleur ; chapardeur", "Thief ; petty thief", "Synonyme : muivi.", "un voleur, un chapardeur"),
    ("Muivi", "Voleur", "Thief", "Pluriel : mivi. Synonyme : muyibi.", "voleur"),
    ("Muonso", "Partout", "Everywhere", "", "partout"),
    ("Muisisa", "En faire voir à quelqu'un", "To give someone a hard time", "Synonyme : potesa.", "en faire voir à quelqu'un"),
    ("Potesa", "S'en prendre à quelqu'un ; faire voir ; faire sentir ; en faire voir à quelqu'un", "To take it out on someone ; to show ; to make feel ; to give someone a hard time", "Synonyme : muisisa.", "s'en prendre à quelqu'un, en faire voir à quelqu'un"),
]

EXTRA_CORRECTIONS = [
    ("bâtir un abri de fortune", "Fukidika"),
    ("frelons sylvestres", "Mafungununu"),
]

def norm(value):
    value = unicodedata.normalize("NFD", value.lower())
    value = "".join(c for c in value if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9|]+", " ", value).strip()

def merge_text(old, new):
    if not old:
        return new
    parts = [p.strip() for p in re.split(r"[;|]", old) if p.strip()]
    for part in [p.strip() for p in re.split(r"[;|]", new) if p.strip()]:
        if norm(part) not in {norm(p) for p in parts}:
            parts.append(part)
    return " ; ".join(parts)

def merge_note(old, new):
    if not new:
        return old or ""
    if not old:
        return new
    return old if norm(new) in norm(old) else old.rstrip(".") + ". " + new

canonical = json.loads(CANONICAL.read_text())
shared = json.loads(SHARED.read_text())
corrections = []
updated = added = 0
for lari, fr, en, note, source_fr in ROWS:
    target = norm(lari)
    matches = [e for e in canonical if norm(e["lari"]) == target]
    if len(matches) > 1:
        raise RuntimeError(f"Doublon canonique existant: {lari}")
    if matches:
        entry = matches[0]
        entry["fr"] = merge_text(entry.get("fr", ""), fr)
        entry["en"] = merge_text(entry.get("en", ""), en)
        entry["note"] = merge_note(entry.get("note", ""), note)
        if not entry["note"]:
            entry.pop("note", None)
        updated += 1
    else:
        entry = {"lari": lari, "fr": fr, "en": en}
        if note:
            entry["note"] = note
        canonical.append(entry)
        added += 1
    shared_matches = [e for e in shared if norm(e["lari"]) == target]
    if shared_matches:
        shared_entry = shared_matches[0]
        shared_entry["fr"] = merge_text(shared_entry.get("fr", ""), fr)
        shared_entry["note"] = merge_note(shared_entry.get("note", ""), note)
        if not shared_entry["note"]:
            shared_entry.pop("note", None)
    else:
        shared_entry = {"lari": lari, "fr": fr, "mandombe": lari}
        if note:
            shared_entry["note"] = note
        shared.append(shared_entry)
    corrections.append((source_fr, lari, note))

corrections.extend((source, lari, "Forme plurielle validée.") for source, lari in EXTRA_CORRECTIONS)
canonical.sort(key=lambda e: norm(e["lari"]))
CANONICAL.write_text(json.dumps(canonical, ensure_ascii=False, indent=1) + "\n")
SHARED.write_text(json.dumps(shared, ensure_ascii=False, separators=(", ", ": ")) + "\n")
Path("/tmp/validated-corrections-2026-12-03.json").write_text(json.dumps(corrections, ensure_ascii=False, indent=1))
assert not any("weka movie" in e["lari"].lower() for e in canonical)
assert any(e["lari"] == "Wa zeba na muivi nge mpe weka muivi" for e in canonical)
print(f"Dictionnaire canonique: {updated} entrées enrichies, {added} ajoutées; {len(canonical)} total.")
print(f"Corpus partagé: {len(shared)} entrées; {len(corrections)} correspondances exactes préparées.")
