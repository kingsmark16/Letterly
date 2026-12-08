import type { ComponentType } from "react";
import { AnniversaryKeepsakeThumbnail } from "./anniversary-keepsake/thumbnail";
import { BirthdayWishThumbnail } from "./birthday-wish/thumbnail";
import type { ChooseYourHeartQuestion } from "./choose-your-heart/first-section";
import { ChooseYourHeartThumbnail } from "./choose-your-heart/thumbnail";
import { GoldenTributeThumbnail } from "./golden-tribute/thumbnail";
import { MonthByMonthThumbnail } from "./month-by-month/thumbnail";
import { PressedNoteThumbnail } from "./pressed-note/thumbnail";
import { SecretLetterThumbnail } from "./secret-letter/thumbnail";
import type { WebTemplateId } from "./registration";
export interface TemplateThumbnailInput {
  id: string;
  journeyQuestion?: ChooseYourHeartQuestion | null;
  letterTitle?: string;
}
export const templateThumbnails = {
  "confession.secret-letter": SecretLetterThumbnail,
  "confession.choose-your-heart": ChooseYourHeartThumbnail,
  "birthday.birthday-wish": BirthdayWishThumbnail,
  "anniversary.anniversary-keepsake": AnniversaryKeepsakeThumbnail,
  "monthsary.month-by-month": MonthByMonthThumbnail,
  "thank-you.pressed-note": PressedNoteThumbnail,
  "appreciation.golden-tribute": GoldenTributeThumbnail,
} satisfies Record<WebTemplateId, ComponentType<TemplateThumbnailInput>>;
