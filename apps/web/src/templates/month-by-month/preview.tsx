import type { SecretLetterRenderModel } from "@letterly/templates/secret-letter";
import coffeeMornings from "../secret-letter/assets/coffee-mornings.jpg";
import handwrittenLetter from "../secret-letter/assets/handwritten-letter.jpg";
import holdingHands from "../secret-letter/assets/holding-hands.jpg";
import { MonthByMonthRenderer } from "./renderer";

const mockMonthByMonth: SecretLetterRenderModel = {
  title: "Another month side by side",
  recipientName: "Nadia",
  mainMessage:
    "Happy monthsary to my favorite part of every ordinary week. Another page turned on the calendar, and somehow the smallest days with you still feel like the ones I want to keep forever.\n\nThis past month gave me so many quiet favorites: splitting iced coffee after long afternoons, catching each other laughing before the punchline even landed, and knowing there is always a calm place waiting wherever we meet up.\n\nThank you for making another month feel steady, lighthearted, and unmistakably ours. Here is to turning the next page together and saving even more frames along the way.",
  creatorName: "Mateo",
  sections: [],
  images: [
    {
      imageId: "00000000-0000-4000-8000-000000000301",
      mediaUrl: coffeeMornings.src,
      caption: "Slow Saturday iced coffee before our errands",
    },
    {
      imageId: "00000000-0000-4000-8000-000000000302",
      mediaUrl: holdingHands.src,
      caption: "Late walk home after dinner when the street went quiet",
    },
    {
      imageId: "00000000-0000-4000-8000-000000000303",
      mediaUrl: handwrittenLetter.src,
      caption: "Little notes and ticket stubs tucked away from this month",
    },
  ],
};

export function MonthByMonthPreview(): React.JSX.Element {
  return <MonthByMonthRenderer preview model={mockMonthByMonth} />;
}
