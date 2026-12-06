import { anniversaryKeepsakeTemplate } from "@letterly/templates/anniversary-keepsake";
import { birthdayWishTemplate } from "@letterly/templates/birthday-wish";
import { chooseYourHeartTemplate } from "@letterly/templates/choose-your-heart";
import { goldenTributeTemplate } from "@letterly/templates/golden-tribute";
import { monthByMonthTemplate } from "@letterly/templates/month-by-month";
import { pressedNoteTemplate } from "@letterly/templates/pressed-note";
import { secretLetterTemplate } from "@letterly/templates/secret-letter";
import { createCatalogProvisioningPlan } from "@letterly/templates/catalog-provisioning";
import { categoryDefinitions } from "@letterly/templates/category-definitions";

export { categoryDefinitions };

export const templateDefinitions = [
  {
    categoryKey: "confession",
    name: "Secret Letter",
    description: "A romantic letter with optional interactive features.",
    displayOrder: 1,
    status: "ACTIVE",
    definition: secretLetterTemplate,
  },
  {
    categoryKey: "confession",
    name: "Choose Your Heart",
    description: "A guided branching journey with a personal result.",
    displayOrder: 2,
    status: "ACTIVE",
    definition: chooseYourHeartTemplate,
  },
  {
    categoryKey: "birthday",
    name: "Birthday Wish",
    description:
      "A warm birthday keepsake card with a candle wish ritual, photo memories, and music.",
    displayOrder: 1,
    status: "ACTIVE",
    definition: birthdayWishTemplate,
  },
  {
    categoryKey: "anniversary",
    name: "Anniversary Keepsake",
    description:
      "A moonlit indigo keepsake card with a silk ribbon untie ritual, photo memories, and music.",
    displayOrder: 1,
    status: "ACTIVE",
    definition: anniversaryKeepsakeTemplate,
  },
  {
    categoryKey: "monthsary",
    name: "Month by Month",
    description:
      "A frosted eucalyptus keepsake card with a calendar page turn ritual, photo memories, and music.",
    displayOrder: 1,
    status: "ACTIVE",
    definition: monthByMonthTemplate,
  },
  {
    categoryKey: "thank-you",
    name: "Pressed Note",
    description:
      "A sunlit sage stationery keepsake with a botanical wax seal opening ritual, photo memories, and music.",
    displayOrder: 1,
    status: "ACTIVE",
    definition: pressedNoteTemplate,
  },
  {
    categoryKey: "appreciation",
    name: "Golden Tribute",
    description:
      "A gilded amber dedication folio with a brass bookmark clasp ritual, photo memories, and music.",
    displayOrder: 1,
    status: "ACTIVE",
    definition: goldenTributeTemplate,
  },
] as const;

createCatalogProvisioningPlan(categoryDefinitions, templateDefinitions);
