import { templateDefinitions } from "@letterly/templates/catalog";

const presentationMetadata = {
  "confession.secret-letter": {
    previewDescription: "A romantic letter with optional interactive features.",
    dialogDescription:
      "A quiet place for the words you want someone to return to, with room for memories and a private reply.",
    previewLabel: "Secret Letter sample preview",
    thumbnailAppearance: "letter",
    publicTitle: "A Secret Letter on Letterly",
    publicDescription: "A personal letter shared through Letterly.",
    metadataTag: undefined,
  },
  "confession.choose-your-heart": {
    previewDescription: "A thoughtful question led by your own words.",
    dialogDescription:
      "A thoughtful question led by your own words, with each answer opening a different part of the story.",
    previewLabel: "Template sample preview",
    thumbnailAppearance: "journey",
    publicTitle: "Choose Your Heart",
    publicDescription: "A guided heart journey shared through Letterly.",
    metadataTag: "choose-your-heart",
  },
  "birthday.birthday-wish": {
    previewDescription:
      "An interactive birthday candle wish that unfolds into a keepsake card.",
    dialogDescription:
      "Invite them to blow out the candle, then unfold a personal birthday letter with cherished photos and a soundtrack.",
    previewLabel: "Birthday Wish sample preview",
    thumbnailAppearance: "letter",
    publicTitle: "A Birthday Wish on Letterly",
    publicDescription: "A personal birthday wish shared through Letterly.",
    metadataTag: "birthday-wish",
  },
  "anniversary.anniversary-keepsake": {
    previewDescription:
      "A moonlit indigo keepsake sealed with an ice-blue silk ribbon that unfolds into a lasting letter.",
    dialogDescription:
      "Invite them to untie the silk ribbon, then unfold a personal anniversary letter with photo memories and a soundtrack.",
    previewLabel: "Anniversary Keepsake sample preview",
    thumbnailAppearance: "letter",
    publicTitle: "An Anniversary Keepsake on Letterly",
    publicDescription:
      "A personal anniversary keepsake shared through Letterly.",
    metadataTag: "anniversary-keepsake",
  },
  "monthsary.month-by-month": {
    previewDescription:
      "A frosted eucalyptus desk calendar leaf that turns aside to reveal a monthly keepsake letter.",
    dialogDescription:
      "Invite them to turn the calendar page, then unfold a personal monthsary letter with photo memories and a soundtrack.",
    previewLabel: "Month by Month sample preview",
    thumbnailAppearance: "letter",
    publicTitle: "A Month by Month Keepsake on Letterly",
    publicDescription: "A personal monthsary keepsake shared through Letterly.",
    metadataTag: "month-by-month",
  },
  "thank-you.pressed-note": {
    previewDescription:
      "A sunlit sage pocket envelope sealed with an embossed botanical crest that slides open into a gratitude letter.",
    dialogDescription:
      "Invite them to break the embossed botanical seal, then unfold a personal thank you note with photo memories and a soundtrack.",
    previewLabel: "Pressed Note sample preview",
    thumbnailAppearance: "letter",
    publicTitle: "A Pressed Note on Letterly",
    publicDescription: "A personal thank you note shared through Letterly.",
    metadataTag: "pressed-note",
  },
  "appreciation.golden-tribute": {
    previewDescription:
      "A gilded amber dedication folio closed with an engraved brass bookmark clasp that opens into a tribute letter.",
    dialogDescription:
      "Invite them to unclasp the brass bookmark, then unfold a personal appreciation tribute with photo memories and a soundtrack.",
    previewLabel: "Golden Tribute sample preview",
    thumbnailAppearance: "letter",
    publicTitle: "A Golden Tribute on Letterly",
    publicDescription:
      "A personal appreciation tribute shared through Letterly.",
    metadataTag: "golden-tribute",
  },
} as const satisfies Record<
  (typeof templateDefinitions)[number]["definition"]["registryKey"],
  {
    previewDescription: string;
    dialogDescription: string;
    previewLabel: string;
    thumbnailAppearance: "letter" | "journey";
    publicTitle: string;
    publicDescription: string;
    metadataTag: string | undefined;
  }
>;

export type WebTemplateId = keyof typeof presentationMetadata;
export const webTemplateRegistrations = templateDefinitions.map((catalog) => ({
  id: catalog.definition.registryKey,
  categoryKey: catalog.categoryKey,
  templateKey: catalog.definition.renderer.key,
  version: catalog.definition.version,
  name: catalog.name,
  capabilities: catalog.definition.capabilities,
  ...presentationMetadata[catalog.definition.registryKey],
}));
export type WebTemplateRegistration = (typeof webTemplateRegistrations)[number];
export interface WebTemplateIdentity {
  templateKey: string;
  categoryKey?: string | undefined;
  version?: number | undefined;
  registryKey?: string | undefined;
}

export function resolveWebTemplate<
  T extends {
    id: string;
    categoryKey: string;
    templateKey: string;
    version: number;
  },
>(identity: WebTemplateIdentity, registrations: readonly T[]): T | undefined {
  const matches = registrations.filter(
    (entry) =>
      entry.templateKey === identity.templateKey &&
      (!("categoryKey" in identity) ||
        entry.categoryKey === identity.categoryKey) &&
      (!("version" in identity) || entry.version === identity.version) &&
      (!("registryKey" in identity) || entry.id === identity.registryKey),
  );
  return matches.length === 1 ? matches[0] : undefined;
}

export function getWebTemplate(
  identity: WebTemplateIdentity,
): WebTemplateRegistration | undefined {
  return resolveWebTemplate(identity, webTemplateRegistrations);
}

export function hasWebTemplateFamily(
  templateKey: string,
  registrations: readonly { templateKey: string }[] = webTemplateRegistrations,
): boolean {
  return registrations.some((entry) => entry.templateKey === templateKey);
}

export function createTemplatePreviewPath(
  identity: WebTemplateIdentity,
  startHref: string,
): string {
  const search = new URLSearchParams({ start: startHref });
  if ("categoryKey" in identity)
    search.set("category", identity.categoryKey ?? "");
  if ("version" in identity)
    search.set("version", String(identity.version ?? ""));
  return `/preview/${encodeURIComponent(identity.templateKey)}?${search}`;
}

export function getPublicWebTemplate(identity: {
  key: string;
  version: number;
  registryKey?: string;
}): WebTemplateRegistration | undefined {
  return getWebTemplate({
    templateKey: identity.key,
    version: identity.version,
    ...("registryKey" in identity ? { registryKey: identity.registryKey } : {}),
  });
}
