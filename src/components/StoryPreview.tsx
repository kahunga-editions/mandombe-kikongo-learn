import PremiumGate from "@/components/PremiumGate";
import MandombeSpeaker from "@/components/MandombeSpeaker";
import TranslationSpeaker from "@/components/TranslationSpeaker";
import LingalaMandombe from "@/components/LingalaMandombe";
import { useLanguage, Language } from "@/contexts/LanguageContext";
import { useTranslatedContent } from "@/hooks/useTranslatedContent";
import { usePremiumContent } from "@/hooks/usePremiumContent";
import { Loader2 } from "lucide-react";
import nsayiPanel1 from "@/assets/nsayi-panel-1.jpg";
import nsayiPanel2 from "@/assets/nsayi-panel-2.jpg";
import nsayiPanel3 from "@/assets/nsayi-panel-3.jpg";
import nsayiPanel4 from "@/assets/nsayi-panel-4.jpg";
import nsayiPanel5 from "@/assets/nsayi-panel-5.jpg";
import nsayiPanel6 from "@/assets/nsayi-panel-6.jpg";
import nsayiPanel7 from "@/assets/nsayi-panel-7.jpg";
import nsayiPanel8 from "@/assets/nsayi-panel-8.jpg";
import nsayiPanel9 from "@/assets/nsayi-panel-9.jpg";
import nsayiPanel10 from "@/assets/nsayi-panel-10.jpg";
import nsayiPanel11 from "@/assets/nsayi-panel-11.jpg";
import nsayiPanel12 from "@/assets/nsayi-panel-12.jpg";
import nsayiPanel13 from "@/assets/nsayi-panel-13.jpg";
import nsayiPanel14 from "@/assets/nsayi-panel-14.jpg";
import nsayiPanel15 from "@/assets/nsayi-panel-15.jpg";
import nsayiPanel16 from "@/assets/nsayi-panel-16.jpg";
import nsayiPanel17 from "@/assets/nsayi-panel-17.jpg";
import nsayiPanel18 from "@/assets/nsayi-panel-18.jpg";
import nsayiPanel19 from "@/assets/nsayi-panel-19.jpg";
import nsayiPanel20 from "@/assets/nsayi-panel-20.jpg";
import nsayiPanel21 from "@/assets/nsayi-panel-21.jpg";
import nsayiPanel22 from "@/assets/nsayi-panel-22.jpg";
import nsayiPanel23 from "@/assets/nsayi-panel-23.jpg";
import nsayiPanel24 from "@/assets/nsayi-panel-24.jpg";
import nsayiPanel25 from "@/assets/nsayi-panel-25.jpg";

/* ── Language helpers ── */

const LANG_META: Record<Language, { flag: string; label: string }> = {
  fr: { flag: "🇫🇷", label: "FR" },
  en: { flag: "🇬🇧", label: "EN" },
  pt: { flag: "🇵🇹", label: "PT" },
  es: { flag: "🇪🇸", label: "ES" },
  it: { flag: "🇮🇹", label: "IT" },
  ln: { flag: "🇨🇩", label: "LN" },
  el: { flag: "🇬🇷", label: "EL" },
  ko: { flag: "🇰🇷", label: "KO" },
  de: { flag: "🇩🇪", label: "DE" },
};

/* ── Story data – texte fidèle au PDF ── */

type StoryPanel = { image: string; lari: string; mandombe?: string; french: string };

const storyPanels: StoryPanel[] = [
  {
    image: nsayiPanel1,
    lari: "Lumbu tshi moshi, mu ntangu ya ntama, ku nsi ya Kongo, muana n'Kento beri ta nkumbu Nsayi na ndiku'andi Sunda.",
    french: "Il était une fois, dans le Kongo, il y a très longtemps, une petite fille nommée Nsayi et sa meilleure amie Sunda.",
  },
  {
    image: nsayiPanel2,
    lari: "Ha tshimoshi beri kuenda ku nzo mikanda, ntangu ya yingi beri yokesa ha tshimoshi, mu kue longoke bima bia mona na mu kue sakane ku mbaji nzo mikanda.",
    french: "Nsayi et Sunda allaient à l'école ensemble et passaient de merveilleuses journées en apprenant de nouvelles choses et en jouant dans la cour de l'école.",
  },
  {
    image: nsayiPanel3,
    lari: "Mu ntama, bantu bo ba lombo ba na taLuLu tshiya ntangu, ntangu beri talaka mu zaba buishi.",
    french: "Avant, les gens qui n'avaient pas de montres, utilisaient le soleil pour savoir l'heure qu'il était.",
  },
];

/* Panels 4-25: only the illustrations stay here; the text is served to Premium accounts. */
const premiumPanelImages: string[] = [
  nsayiPanel4,
  nsayiPanel5,
  nsayiPanel6,
  nsayiPanel7,
  nsayiPanel8,
  nsayiPanel9,
  nsayiPanel10,
  nsayiPanel11,
  nsayiPanel12,
  nsayiPanel13,
  nsayiPanel14,
  nsayiPanel15,
  nsayiPanel16,
  nsayiPanel17,
  nsayiPanel18,
  nsayiPanel19,
  nsayiPanel20,
  nsayiPanel21,
  nsayiPanel22,
  nsayiPanel23,
  nsayiPanel24,
  nsayiPanel25,
];


const StoryPreview = () => {
  const { t, language } = useLanguage();
  const { getTranslation, isTranslating } = useTranslatedContent({ alwaysDynamic: true });
  const premiumContent = usePremiumContent();
  const premiumPanels: StoryPanel[] = (premiumContent?.storyPanels ?? []).map((panel, i) => ({
    ...panel,
    image: premiumPanelImages[i],
  }));

  const layouts: Array<"wide" | "left" | "right"> = ["wide", "right", "left"];
  const { flag, label } = LANG_META[language];

  return (
    <section id="stories" className="py-24 bg-card">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <p className="font-mandombe text-3xl md:text-4xl text-gold mb-6">Binsamu</p>
          <p className="text-primary font-body text-sm tracking-[0.25em] uppercase mb-3">
            {t("stories.eyebrow")}
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            {t("stories.title")}
          </h2>
          {isTranslating && (
            <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm mt-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{t("lessons.translating") || "Traduction en cours..."}</span>
            </div>
          )}
        </div>

        <div className="max-w-5xl mx-auto">
          {/* Story title card */}
          <div className="bg-earth-deep rounded-t-2xl p-6 md:p-8 border border-border border-b-0">
            <p className="font-mandombe text-2xl md:text-3xl text-gold/80 mb-6">
              Nsayi ku nzo mikanda na sangi
            </p>
            <h3 className="font-display text-2xl md:text-3xl font-bold text-gold mb-1">
              {t("stories.storySubtitle")}
            </h3>
            <p className="text-cream/80 text-sm mb-1">{t("stories.storyDescShort")}</p>
            <p className="text-cream/60 text-xs">{t("stories.storyDesc")}</p>
          </div>

          {/* Comic strip panels */}
          <div className="bg-background border border-border border-t-0 rounded-b-2xl overflow-hidden">
            {/* FREE: Panels 1-3 */}
            <div className="p-4 md:p-6 space-y-6">
              {storyPanels.slice(0, 3).map((panel, i) => (
                <ComicPanel
                  key={i}
                  image={panel.image}
                  panelNumber={i + 1}
                  layout={layouts[i % 3]}
                  lari={panel.lari}
                  mandombe={panel.mandombe}
                  french={panel.french}
                  translatedText={language === "fr" ? panel.french : getTranslation(panel.french)}
                  langFlag={flag}
                  langLabel={label}
                  language={language}
                />
              ))}
            </div>

            {/* PREMIUM: Panels 4-25 */}
            <div className="px-4 md:px-6 pb-6">
              <PremiumGate label={t("stories.continue")}>
                <div className="space-y-6">
                  {!premiumContent && (
                    <div className="flex justify-center py-10">
                      <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                    </div>
                  )}
                  {premiumPanels.map((panel, i) => (
                    <ComicPanel
                      key={i + 3}
                      image={panel.image}
                      panelNumber={i + 4}
                      layout={layouts[(i + 3) % 3]}
                      lari={panel.lari}
                      mandombe={panel.mandombe}
                      french={panel.french}
                      translatedText={language === "fr" ? panel.french : getTranslation(panel.french)}
                      langFlag={flag}
                      langLabel={label}
                      language={language}
                    />
                  ))}

                  {/* Story ending */}
                  <div className={premiumContent ? "text-center py-6 border-t border-border" : "hidden"}>
                    <p className="font-mandombe text-3xl text-gold/60 mb-2">Nsamu wusukidi</p>
                    <p className="font-display text-lg text-foreground italic">{t("stories.end")}</p>
                  </div>
                </div>
              </PremiumGate>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ── Comic Panel Component ── */

interface ComicPanelProps {
  image: string;
  panelNumber: number;
  layout: "wide" | "left" | "right";
  lari: string;
  mandombe?: string;
  french: string;
  translatedText: string;
  langFlag: string;
  langLabel: string;
  language: Language;
}

const ComicPanel = ({
  image,
  panelNumber,
  layout,
  lari,
  mandombe,
  french,
  translatedText,
  langFlag,
  langLabel,
  language,
}: ComicPanelProps) => {
  const isWide = layout === "wide";
  const isRight = layout === "right";

  return (
    <div
      className={`rounded-xl overflow-hidden border-2 border-foreground/10 shadow-md ${
        isWide ? "" : "md:grid md:grid-cols-2"
      }`}
    >
      {/* Image side */}
      <div className={`relative ${isRight ? "md:order-2" : ""}`}>
        <img
          src={image}
          alt={`Story panel ${panelNumber}`}
          className={`w-full object-cover ${isWide ? "h-64 md:h-80 object-top" : "h-56 md:h-full"}`}
          loading="lazy"
          decoding="async"
        />
        {/* Panel number badge */}
        <div className="absolute top-3 left-3 w-8 h-8 rounded-full bg-gold text-earth-deep flex items-center justify-center font-bold text-sm shadow-lg">
          {panelNumber}
        </div>
      </div>

      {/* Text side */}
      <div className={`p-4 md:p-6 flex flex-col justify-center space-y-3 ${isWide ? "" : ""}`}>
        {/* Mandombe script (Lari text rendered in Mandombe font) */}
        <div className="bg-earth-deep/5 dark:bg-earth-deep/20 rounded-lg p-3 border border-gold/20 flex items-start gap-2">
          <MandombeSpeaker lariText={lari} className="mt-0.5 shrink-0" />
          <p className="font-mandombe text-lg md:text-xl text-gold leading-relaxed">{mandombe || lari}</p>
        </div>

        {/* Lari (Latin script) */}
        <div className="flex items-start gap-2">
          <MandombeSpeaker lariText={lari} className="mt-0.5 shrink-0" />
          <p className="text-foreground text-sm font-medium">
            <span className="text-gold font-bold">Lari:</span> {lari}
          </p>
        </div>

        {/* Translated text in selected language */}
        <div className="flex items-start gap-2">
          <TranslationSpeaker text={translatedText} lang={language} className="mt-0.5 shrink-0" />
          <p className="text-muted-foreground text-sm">
            <span className="font-semibold text-foreground">{langFlag} {langLabel}:</span> {translatedText}
          </p>
        </div>

        {/* Lingala Mandombe rendering */}
        {language === "ln" && <LingalaMandombe frenchText={french} />}
      </div>
    </div>
  );
};

export default StoryPreview;
