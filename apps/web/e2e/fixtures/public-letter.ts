import { publicSecretLetterResponseSchema } from "@letterly/contracts/pages";

type FixtureMemory = {
  imageId: string;
  caption: string;
};

const paginatedMessage = Array.from(
  { length: 60 },
  (_, index) =>
    `Memory ${index + 1} stays close whenever I remember how ordinary days became a story worth keeping.`,
).join(" ");

function createPublicLetterFixture(
  displaySlug: string,
  memories: readonly FixtureMemory[] = [],
  mainMessage = "These words belong to the published letter.",
) {
  return publicSecretLetterResponseSchema.parse({
    displaySlug,
    canonicalUrl: `http://127.0.0.1:3100/p/${displaySlug}`,
    template: {
      registryKey: "confession.secret-letter",
      key: "secret-letter",
      version: 1,
    },
    recipientName: "Fixture Reader",
    mainMessage,
    sections: [],
    images: memories.map((memory) => ({
      ...memory,
      mediaUrl: `/p/${displaySlug}/media/${memory.imageId}`,
    })),
    response: { enabled: false },
  });
}

export const publicLetterFixtures = {
  "fixture-letter": createPublicLetterFixture("fixture-letter"),
  "fixture-letter-youtube": publicSecretLetterResponseSchema.parse({
    ...createPublicLetterFixture("fixture-letter-youtube"),
    audioLink: {
      id: "50000000-0000-4000-8000-000000000001",
      provider: "YOUTUBE",
      videoId: "abcdefghijk",
      displayTitle: "Fixture YouTube song",
      durationSeconds: null,
      metadataExpiresAt: null,
    },
  }),
  "fixture-letter-paginated": createPublicLetterFixture(
    "fixture-letter-paginated",
    [],
    paginatedMessage,
  ),
  "fixture-letter-gallery": createPublicLetterFixture(
    "fixture-letter-gallery",
    [
      {
        imageId: "40000000-0000-4000-8000-000000000001",
        caption: "First saved memory",
      },
      {
        imageId: "40000000-0000-4000-8000-000000000002",
        caption: "Second saved memory",
      },
    ],
  ),
  "fixture-letter-locked": publicSecretLetterResponseSchema.parse({
    state: "LOCKED",
    displaySlug: "fixture-letter-locked",
    canonicalUrl: "http://127.0.0.1:3100/p/fixture-letter-locked",
    template: {
      registryKey: "confession.secret-letter",
      key: "secret-letter",
      version: 1,
    },
    recipientName: "Fixture Reader",
  }),
  "fixture-birthday": publicSecretLetterResponseSchema.parse({
    displaySlug: "fixture-birthday",
    canonicalUrl: "http://127.0.0.1:3100/p/fixture-birthday",
    template: {
      registryKey: "birthday.birthday-wish",
      key: "birthday-wish",
      version: 1,
    },
    title: "Another year of you",
    recipientName: "Birthday Reader",
    mainMessage: "Wishing you the brightest birthday and a year full of joy.",
    creatorName: "Alex",
    sections: [],
    images: [],
    response: { enabled: false },
  }),
  "fixture-birthday-locked": publicSecretLetterResponseSchema.parse({
    state: "LOCKED",
    displaySlug: "fixture-birthday-locked",
    canonicalUrl: "http://127.0.0.1:3100/p/fixture-birthday-locked",
    template: {
      registryKey: "birthday.birthday-wish",
      key: "birthday-wish",
      version: 1,
    },
    recipientName: "Birthday Reader",
  }),
  "fixture-anniversary": publicSecretLetterResponseSchema.parse({
    displaySlug: "fixture-anniversary",
    canonicalUrl: "http://127.0.0.1:3100/p/fixture-anniversary",
    template: {
      registryKey: "anniversary.anniversary-keepsake",
      key: "anniversary-keepsake",
      version: 1,
    },
    title: "Every moonlit chapter with you",
    recipientName: "Anniversary Reader",
    mainMessage:
      "Thank you for every quiet evening and shared milestone together.",
    creatorName: "Julian",
    sections: [],
    images: [],
    response: { enabled: false },
  }),
  "fixture-anniversary-locked": publicSecretLetterResponseSchema.parse({
    state: "LOCKED",
    displaySlug: "fixture-anniversary-locked",
    canonicalUrl: "http://127.0.0.1:3100/p/fixture-anniversary-locked",
    template: {
      registryKey: "anniversary.anniversary-keepsake",
      key: "anniversary-keepsake",
      version: 1,
    },
    recipientName: "Anniversary Reader",
  }),
  "fixture-monthsary": publicSecretLetterResponseSchema.parse({
    displaySlug: "fixture-monthsary",
    canonicalUrl: "http://127.0.0.1:3100/p/fixture-monthsary",
    template: {
      registryKey: "monthsary.month-by-month",
      key: "month-by-month",
      version: 1,
    },
    title: "Another month side by side",
    recipientName: "Monthsary Reader",
    mainMessage:
      "Thank you for turning every ordinary week into my favorite page.",
    creatorName: "Mateo",
    sections: [],
    images: [],
    response: { enabled: false },
  }),
  "fixture-monthsary-rich": publicSecretLetterResponseSchema.parse({
    displaySlug: "fixture-monthsary-rich",
    canonicalUrl: "http://127.0.0.1:3100/p/fixture-monthsary-rich",
    template: {
      registryKey: "monthsary.month-by-month",
      key: "month-by-month",
      version: 1,
    },
    title: "Another month side by side",
    recipientName: "Monthsary Reader",
    mainMessage: paginatedMessage,
    creatorName: "Mateo",
    sections: [],
    images: [
      {
        imageId: "40000000-0000-4000-8000-000000000301",
        caption: "Unavailable monthsary frame",
        mediaUrl:
          "/p/fixture-monthsary-rich/media/40000000-0000-4000-8000-000000000301",
      },
      {
        imageId: "40000000-0000-4000-8000-000000000302",
        caption: "Saved eucalyptus walk frame",
        mediaUrl:
          "/p/fixture-monthsary-rich/media/40000000-0000-4000-8000-000000000302",
      },
    ],
    audioLink: {
      id: "50000000-0000-4000-8000-000000000301",
      provider: "YOUTUBE",
      videoId: "abcdefghijk",
      displayTitle: "Fixture Monthsary song",
      durationSeconds: null,
      metadataExpiresAt: null,
    },
    response: { enabled: false },
  }),
  "fixture-monthsary-locked": publicSecretLetterResponseSchema.parse({
    state: "LOCKED",
    displaySlug: "fixture-monthsary-locked",
    canonicalUrl: "http://127.0.0.1:3100/p/fixture-monthsary-locked",
    template: {
      registryKey: "monthsary.month-by-month",
      key: "month-by-month",
      version: 1,
    },
    recipientName: "Monthsary Reader",
  }),
  "fixture-thank-you": publicSecretLetterResponseSchema.parse({
    displaySlug: "fixture-thank-you",
    canonicalUrl: "http://127.0.0.1:3100/p/fixture-thank-you",
    template: {
      registryKey: "thank-you.pressed-note",
      key: "pressed-note",
      version: 1,
    },
    title: "Thank you for being here",
    recipientName: "Grateful Reader",
    mainMessage:
      "Thank you for showing up with such steady kindness whenever it mattered most.",
    creatorName: "Sam",
    sections: [],
    images: [],
    response: { enabled: false },
  }),
  "fixture-thank-you-rich": publicSecretLetterResponseSchema.parse({
    displaySlug: "fixture-thank-you-rich",
    canonicalUrl: "http://127.0.0.1:3100/p/fixture-thank-you-rich",
    template: {
      registryKey: "thank-you.pressed-note",
      key: "pressed-note",
      version: 1,
    },
    title: "Thank you for being here",
    recipientName: "Grateful Reader",
    mainMessage: paginatedMessage,
    creatorName: "Sam",
    sections: [],
    images: [
      {
        imageId: "40000000-0000-4000-8000-000000000401",
        caption: "Unavailable gratitude frame",
        mediaUrl:
          "/p/fixture-thank-you-rich/media/40000000-0000-4000-8000-000000000401",
      },
      {
        imageId: "40000000-0000-4000-8000-000000000402",
        caption: "Saved sunlit sage walk frame",
        mediaUrl:
          "/p/fixture-thank-you-rich/media/40000000-0000-4000-8000-000000000402",
      },
    ],
    audioLink: {
      id: "50000000-0000-4000-8000-000000000401",
      provider: "YOUTUBE",
      videoId: "abcdefghijk",
      displayTitle: "Fixture Gratitude song",
      durationSeconds: null,
      metadataExpiresAt: null,
    },
    response: { enabled: false },
  }),
  "fixture-thank-you-locked": publicSecretLetterResponseSchema.parse({
    state: "LOCKED",
    displaySlug: "fixture-thank-you-locked",
    canonicalUrl: "http://127.0.0.1:3100/p/fixture-thank-you-locked",
    template: {
      registryKey: "thank-you.pressed-note",
      key: "pressed-note",
      version: 1,
    },
    recipientName: "Grateful Reader",
  }),
  "fixture-appreciation": publicSecretLetterResponseSchema.parse({
    displaySlug: "fixture-appreciation",
    canonicalUrl: "http://127.0.0.1:3100/p/fixture-appreciation",
    template: {
      registryKey: "appreciation.golden-tribute",
      key: "golden-tribute",
      version: 1,
    },
    title: "How much you truly mean to us",
    recipientName: "Valued Reader",
    mainMessage:
      "You bring rare steadiness and warmth to everything you touch, and we are grateful for you.",
    creatorName: "Sam",
    sections: [],
    images: [],
    response: { enabled: false },
  }),
  "fixture-appreciation-rich": publicSecretLetterResponseSchema.parse({
    displaySlug: "fixture-appreciation-rich",
    canonicalUrl: "http://127.0.0.1:3100/p/fixture-appreciation-rich",
    template: {
      registryKey: "appreciation.golden-tribute",
      key: "golden-tribute",
      version: 1,
    },
    title: "How much you truly mean to us",
    recipientName: "Valued Reader",
    mainMessage: paginatedMessage,
    creatorName: "Sam",
    sections: [],
    images: [
      {
        imageId: "40000000-0000-4000-8000-000000000501",
        caption: "Unavailable appreciation frame",
        mediaUrl:
          "/p/fixture-appreciation-rich/media/40000000-0000-4000-8000-000000000501",
      },
      {
        imageId: "40000000-0000-4000-8000-000000000502",
        caption: "Saved gilded amber walk frame",
        mediaUrl:
          "/p/fixture-appreciation-rich/media/40000000-0000-4000-8000-000000000502",
      },
    ],
    audioLink: {
      id: "50000000-0000-4000-8000-000000000501",
      provider: "YOUTUBE",
      videoId: "abcdefghijk",
      displayTitle: "Fixture Appreciation song",
      durationSeconds: null,
      metadataExpiresAt: null,
    },
    response: { enabled: false },
  }),
  "fixture-appreciation-locked": publicSecretLetterResponseSchema.parse({
    state: "LOCKED",
    displaySlug: "fixture-appreciation-locked",
    canonicalUrl: "http://127.0.0.1:3100/p/fixture-appreciation-locked",
    template: {
      registryKey: "appreciation.golden-tribute",
      key: "golden-tribute",
      version: 1,
    },
    recipientName: "Valued Reader",
  }),
};
