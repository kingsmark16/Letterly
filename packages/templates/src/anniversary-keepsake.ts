import type {
  TemplateAudioCapability,
  TemplateCapability,
} from "@letterly/templates/capabilities";
import {
  secretLetterContentSchema,
  secretLetterSettingsSchema,
} from "@letterly/templates/secret-letter";

export const anniversaryKeepsakeContentSchema = secretLetterContentSchema;
export const anniversaryKeepsakeSettingsSchema = secretLetterSettingsSchema;

export const anniversaryKeepsakeTemplate = {
  registryKey: "anniversary.anniversary-keepsake",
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
    theme: "moonlit-indigo",
    fontStyle: "editorial",
    autoPlayMusic: false,
    music: null,
  },
  contentSchema: anniversaryKeepsakeContentSchema,
  settingsSchema: anniversaryKeepsakeSettingsSchema,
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
    key: "anniversary-keepsake",
  },
} as const;
