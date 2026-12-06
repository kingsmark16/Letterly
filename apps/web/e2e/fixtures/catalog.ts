import {
  categoryDefinitions,
  templateDefinitions,
} from "@letterly/templates/catalog";
import { createBrowserCatalogFixture } from "./catalog-builder";

const fixtureIds: Record<string, { id: string; versionId: string }> = {
  "confession.secret-letter": {
    id: "11111111-1111-4111-8111-111111111111",
    versionId: "22222222-2222-4222-8222-222222222222",
  },
  "confession.choose-your-heart": {
    id: "33333333-3333-4333-8333-333333333333",
    versionId: "44444444-4444-4444-8444-444444444444",
  },
  "birthday.birthday-wish": {
    id: "55555555-5555-4555-8555-555555555555",
    versionId: "66666666-6666-4666-8666-666666666666",
  },
  "anniversary.anniversary-keepsake": {
    id: "77777777-7777-4777-8777-777777777777",
    versionId: "88888888-8888-4888-8888-888888888888",
  },
  "monthsary.month-by-month": {
    id: "99999999-9999-4999-8999-999999999999",
    versionId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  },
  "thank-you.pressed-note": {
    id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    versionId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  },
  "appreciation.golden-tribute": {
    id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    versionId: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
  },
};

export const { catalogCategories, catalogTemplates } =
  createBrowserCatalogFixture(
    categoryDefinitions,
    templateDefinitions,
    fixtureIds,
  );
