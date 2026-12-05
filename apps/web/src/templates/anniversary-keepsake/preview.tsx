import type { SecretLetterRenderModel } from "@letterly/templates/secret-letter";
import coffeeMornings from "../secret-letter/assets/coffee-mornings.jpg";
import handwrittenLetter from "../secret-letter/assets/handwritten-letter.jpg";
import holdingHands from "../secret-letter/assets/holding-hands.jpg";
import { AnniversaryKeepsakeRenderer } from "./renderer";

const mockAnniversaryKeepsake: SecretLetterRenderModel = {
  title: "Every moonlit chapter with you",
  recipientName: "Clara",
  mainMessage:
    "Happy anniversary to the person who turned ordinary quiet evenings into my favorite place in the world. Looking back over the year behind us, it is never only the big milestones I remember most, it is the late-night walks after rain, the way we can laugh at the exact same quiet joke, and the steadiness of having you right beside me.\n\nThank you for every patient conversation, every shared playlist on long drives, and every moment you chose kindness even when life felt rushed. Building a life together with you feels calm, clear, and endlessly worth celebrating.\n\nHere is to another year of discovering new places, keeping the small rituals that belong only to us, and writing the next chapters side by side.",
  creatorName: "Julian",
  sections: [],
  images: [
    {
      imageId: "00000000-0000-4000-8000-000000000201",
      mediaUrl: coffeeMornings.src,
      caption: "Quiet morning table before the city woke up",
    },
    {
      imageId: "00000000-0000-4000-8000-000000000202",
      mediaUrl: holdingHands.src,
      caption: "Evening walk along the water after our favorite dinner",
    },
    {
      imageId: "00000000-0000-4000-8000-000000000203",
      mediaUrl: handwrittenLetter.src,
      caption: "Keepsakes saved from the weekend we never wanted to end",
    },
  ],
};

export function AnniversaryKeepsakePreview(): React.JSX.Element {
  return (
    <AnniversaryKeepsakeRenderer preview model={mockAnniversaryKeepsake} />
  );
}
