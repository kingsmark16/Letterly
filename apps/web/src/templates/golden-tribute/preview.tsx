import type { SecretLetterRenderModel } from "@letterly/templates/secret-letter";
import coffeeMornings from "../secret-letter/assets/coffee-mornings.jpg";
import handwrittenLetter from "../secret-letter/assets/handwritten-letter.jpg";
import holdingHands from "../secret-letter/assets/holding-hands.jpg";
import { GoldenTributeRenderer } from "./renderer";

const mockGoldenTribute: SecretLetterRenderModel = {
  title: "How much you truly mean to us",
  recipientName: "Marcus",
  mainMessage:
    "Some people make every room steadier, kinder, and more inspired simply by walking into it, and I did not want another season to pass without telling you plainly how much you mean to me.\n\nYou bring rare integrity, calm wisdom, and genuine warmth to everything you touch. Even when things feel uncertain, your encouragement gives everyone around you the confidence to keep going.\n\nWhenever you wonder whether your care and quiet dedication are noticed, I hope you open this folio again and remember how deeply you are valued.",
  creatorName: "Claire",
  sections: [],
  images: [
    {
      imageId: "00000000-0000-4000-8000-000000000501",
      mediaUrl: coffeeMornings.src,
      caption: "Quiet morning conversations we always look forward to",
    },
    {
      imageId: "00000000-0000-4000-8000-000000000502",
      mediaUrl: holdingHands.src,
      caption: "Steady encouragement through every milestone",
    },
    {
      imageId: "00000000-0000-4000-8000-000000000503",
      mediaUrl: handwrittenLetter.src,
      caption: "Words and wisdom worth keeping for years to come",
    },
  ],
};

export function GoldenTributePreview(): React.JSX.Element {
  return <GoldenTributeRenderer preview model={mockGoldenTribute} />;
}
