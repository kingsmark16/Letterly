import type {
  TemplateAudioCapability,
  TemplateCapability,
} from "@letterly/templates/capabilities";
import {
  secretLetterContentSchema,
  secretLetterSettingsSchema,
} from "@letterly/templates/secret-letter";

export const monthByMonthContentSchema = secretLetterContentSchema;
export const monthByMonthSettingsSchema = secretLetterSettingsSchema;

export const monthByMonthTemplate = {
  registryKey: "monthsary.month-by-month",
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
    theme: "frosted-eucalyptus",
    fontStyle: "editorial",
    autoPlayMusic: false,
    music: null,
  },
  contentSchema: monthByMonthContentSchema,
  settingsSchema: monthByMonthSettingsSchema,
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
    key: "month-by-month",
  },
} as const;
