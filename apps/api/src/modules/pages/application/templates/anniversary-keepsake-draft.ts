import {
  anniversaryKeepsakeContentSchema,
  anniversaryKeepsakeSettingsSchema,
  anniversaryKeepsakeTemplate,
} from '@letterly/templates';
import type { TemplateDraftPolicy } from './draft-policy';
import { updateLetterContent } from './letter-content';

export const anniversaryKeepsakeDraftPolicy: TemplateDraftPolicy = {
  registryKey: anniversaryKeepsakeTemplate.registryKey,
  version: anniversaryKeepsakeTemplate.version,
  update: updateLetterContent,
  initialize(command) {
    return {
      content: anniversaryKeepsakeContentSchema.parse({
        ...anniversaryKeepsakeTemplate.defaultContent,
        recipientName:
          command.recipientName ??
          anniversaryKeepsakeTemplate.defaultContent.recipientName,
        mainMessage:
          command.mainMessage ??
          anniversaryKeepsakeTemplate.defaultContent.mainMessage,
        ...(command.title !== undefined ? { title: command.title } : {}),
        ...(command.creatorName !== undefined
          ? { creatorName: command.creatorName }
          : {}),
      }),
      settings: anniversaryKeepsakeSettingsSchema.parse(
        anniversaryKeepsakeTemplate.defaultSettings,
      ),
    };
  },
};
