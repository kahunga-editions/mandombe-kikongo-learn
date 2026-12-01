import MbutaVoiceButton from "@/components/MbutaVoiceButton";

interface TranslationSpeakerProps {
  text: string;
  lang: string;
  className?: string;
}

const TranslationSpeaker = ({ text, lang, className = "" }: TranslationSpeakerProps) => {
  return <MbutaVoiceButton text={text} lang={lang} className={`h-7 w-7 ${className}`} />;
};

export default TranslationSpeaker;
