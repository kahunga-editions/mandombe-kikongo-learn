import { Volume2 } from "lucide-react";
import { cleanMandombe } from "@/lib/mandombeText";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import PremiumGate from "@/components/PremiumGate";
import { usePremiumContent } from "@/hooks/usePremiumContent";
import { useLanguage } from "@/contexts/LanguageContext";

import vocabGreetings from "@/assets/vocab-greetings.jpg";
import vocabFamily from "@/assets/vocab-family.jpg";
import vocabAnimals from "@/assets/vocab-animals.jpg";
import vocabNature from "@/assets/vocab-nature.jpg";
import vocabBody from "@/assets/vocab-body.jpg";
import vocabActions from "@/assets/vocab-actions.jpg";
import vocabFood from "@/assets/vocab-food.jpg";
import vocabNumbers from "@/assets/vocab-numbers.jpg";
import vocabColors from "@/assets/vocab-colors.jpg";

interface VocabEntry {
  lari: string;
  french: string;
  english: string;
  portuguese: string;
  note?: string;
}

interface VocabCategory {
  id: string;
  label: string;
  lariLabel: string;
  image: string;
  words: VocabEntry[];
  premiumCount?: number;
}

const categories: VocabCategory[] = [
  {
    id: "greetings",
    label: "Greetings",
    lariLabel: "Mbote",
    image: vocabGreetings,
    words: [
      { lari: "Mbote zeno", french: "Bonjour à vous", english: "Hello to you (plural)", portuguese: "Olá a vocês" },
      { lari: "Mbote aku", french: "Bonjour à toi", english: "Hello to you (singular)", portuguese: "Olá a você" },
      { lari: "Mbote zawu", french: "Bonjour à eux", english: "Hello to them", portuguese: "Olá a eles" },
      { lari: "Lu kolele?", french: "Vous allez bien ?", english: "Are you well?", portuguese: "Estão bem?" },
      { lari: "Shama", french: "Sois en bonne santé", english: "Be healthy", portuguese: "Tenha saúde" },
      { lari: "Sikama", french: "Tenir bon", english: "To hold on", portuguese: "Aguentar firme" },
    ],
    premiumCount: 6,
  },
  {
    id: "family",
    label: "People & Family",
    lariLabel: "Kanda",
    image: vocabFamily,
    words: [
      { lari: "Muntu", french: "Un humain", english: "Human", portuguese: "Humano" },
      { lari: "Bantu", french: "Des humains", english: "Humans", portuguese: "Humanos" },
      { lari: "Muana", french: "Enfant", english: "Child", portuguese: "Criança" },
      { lari: "Bala", french: "Enfants", english: "Children", portuguese: "Crianças" },
      { lari: "Nkaka", french: "Grand-père / Grand-mère", english: "Grandfather / Grandmother", portuguese: "Avô / Avó" },
      { lari: "N'kento", french: "Femme", english: "Woman", portuguese: "Mulher" },
    ],
    premiumCount: 23,
  },
  {
    id: "animals",
    label: "Animals",
    lariLabel: "Bibulu",
    image: vocabAnimals,
    words: [
      { lari: "Tshibulu / Kibulu", french: "Un animal", english: "An animal", portuguese: "Um animal", note: "Singulier de Bibulu." },
      { lari: "Bibulu", french: "Les animaux", english: "Animals", portuguese: "Animais" },
      { lari: "Mbuma", french: "Chat", english: "Cat", portuguese: "Gato" },
      { lari: "Mbua", french: "Chien", english: "Dog", portuguese: "Cão" },
      { lari: "Mulumba", french: "Lapin", english: "Rabbit", portuguese: "Coelho" },
      { lari: "Milumba", french: "Lapins", english: "Rabbits", portuguese: "Coelhos" },
      { lari: "Nsusu", french: "Poule", english: "Hen", portuguese: "Galinha" },
      { lari: "Nkombo", french: "Chèvre", english: "Goat", portuguese: "Cabra" },
    ],
    premiumCount: 89,
  },
  {
    id: "nature",
    label: "Nature",
    lariLabel: "Nza",
    image: vocabNature,
    words: [
      { lari: "Mutoto", french: "La Terre", english: "The Earth", portuguese: "A Terra" },
      { lari: "Muti", french: "Arbre", english: "Tree", portuguese: "Árvore" },
      { lari: "Lukaya", french: "Feuille", english: "Leaf", portuguese: "Folha" },
      { lari: "Lumbuetete", french: "Étoile", english: "Star", portuguese: "Estrela" },
      { lari: "Kifulu", french: "Fleur", english: "Flower", portuguese: "Flor" },
    ],
    premiumCount: 10,
  },
  {
    id: "body",
    label: "Body",
    lariLabel: "Nitu",
    image: vocabBody,
    words: [
      { lari: "Ntu", french: "Tête", english: "Head", portuguese: "Cabeça" },
      { lari: "Disu", french: "Œil", english: "Eye", portuguese: "Olho" },
      { lari: "Meso", french: "Yeux", english: "Eyes", portuguese: "Olhos" },
      { lari: "Mbombo", french: "Nez", english: "Nose", portuguese: "Nariz" },
      { lari: "Nua", french: "Bouche", english: "Mouth", portuguese: "Boca" },
      { lari: "Kutu", french: "Oreille", english: "Ear", portuguese: "Orelha" },
      { lari: "Koko", french: "Main, bras", english: "Hand, arm", portuguese: "Mão, braço" },
      { lari: "Kulu", french: "Pied", english: "Foot", portuguese: "Pé" },
    ],
    premiumCount: 70,
  },
  {
    id: "actions",
    label: "Actions & Objects",
    lariLabel: "Bisalu",
    image: vocabActions,
    words: [
      { lari: "Sala", french: "Faire, travailler, construire", english: "To do, to work, to build", portuguese: "Fazer, trabalhar, construir" },
      { lari: "Mbutukulu", french: "Naissance", english: "Birth", portuguese: "Nascimento" },
      { lari: "Mulele", french: "Pagne", english: "Loincloth", portuguese: "Pano" },
      { lari: "Zu", french: "Bruit, voix, langue", english: "Noise, voice, language", portuguese: "Barulho, voz, língua" },
    ],
    premiumCount: 8,
  },
  {
    id: "food",
    label: "Food & Drink",
    lariLabel: "Bidia",
    image: vocabFood,
    words: [
      { lari: "Bidia", french: "Nourriture", english: "Food", portuguese: "Comida" },
      { lari: "Lala dia nsa", french: "Citron", english: "Lemon", portuguese: "Limão" },
      { lari: "Bidisa", french: "Faire bouillir", english: "To make something boil", portuguese: "Fazer ferver" },
    ],
    premiumCount: 10,
  },
  {
    id: "numbers",
    label: "Numbers",
    lariLabel: "Ntalu",
    image: vocabNumbers,
    words: [
      { lari: "Mpavala", french: "Zéro", english: "Zero", portuguese: "Zero" },
      { lari: "Moshi", french: "Un (1)", english: "One (1)", portuguese: "Um (1)" },
      { lari: "Zole", french: "Deux (2)", english: "Two (2)", portuguese: "Dois (2)" },
      { lari: "Tatu", french: "Trois (3)", english: "Three (3)", portuguese: "Três (3)" },
      { lari: "Ya", french: "Quatre (4)", english: "Four (4)", portuguese: "Quatro (4)" },
      { lari: "Tanu", french: "Cinq (5)", english: "Five (5)", portuguese: "Cinco (5)" },
      { lari: "Sambanu", french: "Six (6)", english: "Six (6)", portuguese: "Seis (6)" },
      { lari: "Nsambuadi", french: "Sept (7)", english: "Seven (7)", portuguese: "Sete (7)" },
      { lari: "Nana / Mpomo", french: "Huit (8)", english: "Eight (8)", portuguese: "Oito (8)" },
      { lari: "Vua", french: "Neuf (9)", english: "Nine (9)", portuguese: "Nove (9)" },
      { lari: "Kumi", french: "Dix (10)", english: "Ten (10)", portuguese: "Dez (10)" },
    ],
    premiumCount: 157,
  },
  {
    id: "colors",
    label: "Colors",
    lariLabel: "Tinta",
    image: vocabColors,
    words: [
      { lari: "Tinta", french: "Couleur", english: "Color", portuguese: "Cor" },
      { lari: "Mpembe", french: "Blanc", english: "White", portuguese: "Branco" },
      { lari: "Ndombi", french: "Noir", english: "Black", portuguese: "Preto" },
      { lari: "Mpilu", french: "Violet", english: "Purple / Violet", portuguese: "Violeta / Roxo" },
      { lari: "Mbuaki", french: "Rouge", english: "Red", portuguese: "Vermelho" },
      { lari: "Ngizu", french: "Vert", english: "Green", portuguese: "Verde" },
      { lari: "Ngumbudi", french: "Indigo", english: "Indigo", portuguese: "Índigo" },
      { lari: "Tundu", french: "Jaune", english: "Yellow", portuguese: "Amarelo" },
      { lari: "Mbudi", french: "Bleu", english: "Blue", portuguese: "Azul" },
    ],
  },
];

const WordCard = ({ word }: { word: VocabEntry }) => {
  const { language } = useLanguage();
  const translation = language === "en" ? word.english : language === "pt" ? word.portuguese : word.french;
  const flag = language === "en" ? "GB" : language === "pt" ? "PT" : "FR";

  return (
    <div className="bg-card rounded-xl p-5 border border-border hover:border-primary/30 transition-all group">
      <p className="font-mandombe text-3xl text-gold leading-relaxed mb-4">{cleanMandombe(word.lari)}</p>
      <h4 className="font-display text-xl font-bold text-foreground mb-3 flex items-center gap-2">
        {word.lari}
        <Volume2 className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer" />
      </h4>
      <div className="space-y-1.5 text-sm">
        <p className="text-muted-foreground"><span className="inline-block w-6 text-xs font-bold text-primary/70">{flag}</span>{translation}</p>
        {word.note && <p className="text-muted-foreground/70 italic text-xs mt-2">💡 {word.note}</p>}
      </div>
    </div>
  );
};

const VocabularyPreview = () => {
  const { t } = useLanguage();
  const premiumContent = usePremiumContent();

  return (
    <section id="vocabulary" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <p className="font-mandombe text-3xl md:text-4xl text-gold mb-6">Mazita</p>
          <p className="text-primary font-body text-sm tracking-[0.25em] uppercase mb-3">{t("vocab.eyebrow")}</p>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">{t("vocab.title")}</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            {t("vocab.subtitle")}
          </p>
        </div>

        <Tabs defaultValue="greetings" className="max-w-6xl mx-auto">
          <TabsList className="flex flex-wrap h-auto gap-2 bg-transparent justify-center mb-10">
            {categories.map((cat) => (
              <TabsTrigger
                key={cat.id}
                value={cat.id}
                className="px-4 py-2 rounded-full border border-border bg-card data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:border-primary font-body text-sm transition-all"
              >
                {cat.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {categories.map((cat) => (
            <TabsContent key={cat.id} value={cat.id}>
              <div className="flex items-center gap-6 mb-8 p-6 bg-card rounded-2xl border border-border">
                <img src={cat.image} alt={cat.label} loading="lazy" decoding="async" className="w-20 h-20 md:w-24 md:h-24 rounded-xl object-cover" />
                <div>
                  <p className="font-mandombe text-2xl text-gold leading-normal mb-4">{cleanMandombe(cat.lariLabel)}</p>
                  <h3 className="font-display text-2xl md:text-3xl font-bold text-foreground">{cat.lariLabel}</h3>
                  <p className="text-muted-foreground font-body">
                    {cat.label} — {cat.words.length} {t("vocab.freeWords")}{cat.premiumCount ? ` + ${cat.premiumCount} ${t("vocab.premium")}` : ""}
                  </p>
                </div>
              </div>

              {/* Free words */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {cat.words.map((word, i) => (
                  <WordCard key={i} word={word} />
                ))}
              </div>

              {/* Premium words */}
              {!!cat.premiumCount && (
                <div className="mt-8">
                  <PremiumGate label={`${cat.premiumCount} ${t("vocab.more")} ${cat.label}`}>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {(premiumContent?.vocabWords[cat.id] ?? []).map((word, i) => (
                        <WordCard key={i} word={word} />
                      ))}
                    </div>
                  </PremiumGate>
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
};

export default VocabularyPreview;
