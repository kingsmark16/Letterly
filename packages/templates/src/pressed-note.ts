import type {
  TemplateAudioCapability,
  TemplateCapability,
} from "@letterly/templates/capabilities";
import {
  secretLetterContentSchema,
  secretLetterSettingsSchema,
} from "@letterly/templates/secret-letter";

export const pressedNoteContentSchema = secretLetterContentSchema;
export const pressedNoteSettingsSchema = secretLetterSettingsSchema;

export const pressedNoteTemplate = {
  registryKey: "thank-you.pressed-note",
  version: 1,
  capabilities: [
    "images",
    "audio",
    "passwordProtection",
  ] as readonly TemplateCapability[],
  audioCapability: "optional" as TemplateAudioCapability,
  defaultContent: {
    recipientName: "",
    mainMessage: "",
    sections: [],
  },
  defaultSettings: {
    theme: "sunlit-sage",
    fontStyle: "editorial",
    autoPlayMusic: false,
    music: null,
  },
  contentSchema: pressedNoteContentSchema,
  settingsSchema: pressedNoteSettingsSchema,
  publishRequirements: {
    requiredContentFields: ["recipientName", "mainMessage"] as const,
  },
  questionRules: {
    required: false,
  },
  response: {
    visitorMessagePrompt: "Private message",
    visitorMessagePrivacyText: "Only the page creator can read this message",
    visitorMessageMaxLength: 2_000,
    textAnswerMaxLength: 2_000,
  },
  renderer: {
    key: "pressed-note",
  },
} as const;
