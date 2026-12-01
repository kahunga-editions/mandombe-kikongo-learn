import { useMemo } from "react";
import MbutaVoiceButton from "@/components/MbutaVoiceButton";
import { lariToIpa } from "@/lib/g2p";
import { processLariText } from "@/lib/lari-phonetic-engine";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface MandombeSpeakerProps {
  lariText: string;
  className?: string;
}

const MandombeSpeaker = ({ lariText, className = "" }: MandombeSpeakerProps) => {
  const ipa = lariToIpa(lariText);
  const { syllables } = useMemo(() => processLariText(lariText), [lariText]);
  const syllableDisplay = syllables.map(w => w.join("·")).join(" ");

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex"><MbutaVoiceButton text={lariText} className={className} /></span>
        </TooltipTrigger>

        <TooltipContent side="top">
          <p className="text-xs font-mono">/{ipa}/</p>
          <p className="text-xs text-muted-foreground">{syllableDisplay}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default MandombeSpeaker;
