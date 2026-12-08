import type { SecretLetterRenderModel } from "@letterly/templates/secret-letter";
import coffeeMornings from "../secret-letter/assets/coffee-mornings.jpg";
import handwrittenLetter from "../secret-letter/assets/handwritten-letter.jpg";
import holdingHands from "../secret-letter/assets/holding-hands.jpg";
import { PressedNoteRenderer } from "./renderer";

const mockPressedNote: SecretLetterRenderModel = {
  title: "Thank you for being here",
  recipientName: "Hannah",
  mainMessage:
    "Thank you for showing up with such quiet steadiness when it mattered most. Even in the busiest weeks, you always find a way to listen closely, notice what is needed before anyone asks, and leave everyone around you feeling calmer and supported.\n\nI wanted to send something more lasting than a quick text so you know how deeply your kindness stayed with me. From thoughtful check-ins to the effortless warmth you bring into every room, you make a bigger difference than you realize.\n\nWhenever you need a reminder of how much you are appreciated, I hope you come back to this note and feel every bit of gratitude pressed into these words.",
  creatorName: "Sam",
  sections: [],
  images: [
    {
      imageId: "00000000-0000-4000-8000-000000000401",
      mediaUrl: coffeeMornings.src,
      caption: "Warm coffee catch-up that turned the whole week around",
    },
    {
      imageId: "00000000-0000-4000-8000-000000000402",
      mediaUrl: holdingHands.src,
      caption: "A favorite memory of your steady support",
    },
    {
      imageId: "00000000-0000-4000-8000-000000000403",
      mediaUrl: handwrittenLetter.src,
      caption: "Little notes kept from a season we will not forget",
    },
  ],
};

export function PressedNotePreview(): React.JSX.Element {
  return <PressedNoteRenderer preview model={mockPressedNote} />;
}
