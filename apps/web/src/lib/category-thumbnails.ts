import anniversaryThumbnail from "../../assets/categories/anniversary/anniversary-thumbnail.png";
import birthdayThumbnail from "../../assets/categories/birthday/birthday-thumbnail.png";
import confessionThumbnail from "../../assets/categories/confession/confession-thumbnail.png";
import monthsaryThumbnail from "../../assets/categories/monthsary/monthsary-thumbnail.jpg";
import thankYouThumbnail from "../../assets/categories/thankyou/thankyou-thumbnail.png";

export const categoryThumbnails = {
  anniversary: anniversaryThumbnail,
  birthday: birthdayThumbnail,
  confession: confessionThumbnail,
  monthsary: monthsaryThumbnail,
  "thank-you": thankYouThumbnail,
} as const;

export function getCategoryThumbnail(categoryKey: string) {
  if (categoryKey === "anniversary") return categoryThumbnails.anniversary;
  if (categoryKey === "birthday") return categoryThumbnails.birthday;
  if (categoryKey === "confession") return categoryThumbnails.confession;
  if (categoryKey === "monthsary") return categoryThumbnails.monthsary;
  if (categoryKey === "thank-you") return categoryThumbnails["thank-you"];
  return undefined;
}
