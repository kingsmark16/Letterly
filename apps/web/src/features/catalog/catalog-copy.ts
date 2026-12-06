export const capabilityLabels: Record<string, string> = {
  images: "Images",
  audio: "Music",
  questions: "Questions",
  visitorMessage: "Private replies",
  passwordProtection: "Password protection",
};

const templateIntroByKey: Record<string, string> = {
  "secret-letter": "For the words you want someone to keep.",
  "choose-your-heart": "Turn a heartfelt question into an interactive journey.",
  "birthday-wish": "A candle wish and keepsake card made for their day.",
  "anniversary-keepsake":
    "A moonlit indigo keepsake card sealed with a silk ribbon.",
  "month-by-month":
    "A frosted eucalyptus desk calendar leaf that turns into a keepsake letter.",
  "pressed-note":
    "A sunlit sage pocket envelope with an embossed botanical seal for heartfelt thanks.",
  "golden-tribute":
    "A gilded amber dedication folio with a brass bookmark clasp for lasting appreciation.",
};

export function getTemplateIntro(
  templateKey: string,
  description: string | null,
): string {
  return (
    templateIntroByKey[templateKey] ??
    description ??
    "A personal way to say what matters."
  );
}
