import type {
  TemplateAudioCapability,
  TemplateCapability,
} from "@letterly/templates/capabilities";
import {
  secretLetterContentSchema,
  secretLetterSettingsSchema,
} from "@letterly/templates/secret-letter";

export const goldenTributeContentSchema = secretLetterContentSchema;
export const goldenTributeSettingsSchema = secretLetterSettingsSchema;

export const goldenTributeTemplate = {
  registryKey: "appreciation.golden-tribute",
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
    theme: "warm-amber",
    fontStyle: "editorial",
    autoPlayMusic: false,
    music: null,
  },
  contentSchema: goldenTributeContentSchema,
  settingsSchema: goldenTributeSettingsSchema,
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
    key: "golden-tribute",
  },
} as const;
