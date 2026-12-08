import {
  goldenTributeContentSchema,
  goldenTributeSettingsSchema,
  goldenTributeTemplate,
} from '@letterly/templates';
import type { TemplateDraftPolicy } from './draft-policy';
import { updateLetterContent } from './letter-content';

export const goldenTributeDraftPolicy: TemplateDraftPolicy = {
  registryKey: goldenTributeTemplate.registryKey,
  version: goldenTributeTemplate.version,
  update: updateLetterContent,
  initialize(command) {
    return {
      content: goldenTributeContentSchema.parse({
        ...goldenTributeTemplate.defaultContent,
        recipientName:
          command.recipientName ??
          goldenTributeTemplate.defaultContent.recipientName,
        mainMessage:
          command.mainMessage ??
          goldenTributeTemplate.defaultContent.mainMessage,
        ...(command.title !== undefined ? { title: command.title } : {}),
        ...(command.creatorName !== undefined
          ? { creatorName: command.creatorName }
          : {}),
      }),
      settings: goldenTributeSettingsSchema.parse(
        goldenTributeTemplate.defaultSettings,
      ),
    };
  },
};
