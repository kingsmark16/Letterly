import {
  monthByMonthContentSchema,
  monthByMonthSettingsSchema,
  monthByMonthTemplate,
} from '@letterly/templates';
import type { TemplateDraftPolicy } from './draft-policy';
import { updateLetterContent } from './letter-content';

export const monthByMonthDraftPolicy: TemplateDraftPolicy = {
  registryKey: monthByMonthTemplate.registryKey,
  version: monthByMonthTemplate.version,
  update: updateLetterContent,
  initialize(command) {
    return {
      content: monthByMonthContentSchema.parse({
        ...monthByMonthTemplate.defaultContent,
        recipientName:
          command.recipientName ??
          monthByMonthTemplate.defaultContent.recipientName,
        mainMessage:
          command.mainMessage ??
          monthByMonthTemplate.defaultContent.mainMessage,
        ...(command.title !== undefined ? { title: command.title } : {}),
        ...(command.creatorName !== undefined
          ? { creatorName: command.creatorName }
          : {}),
      }),
      settings: monthByMonthSettingsSchema.parse(
        monthByMonthTemplate.defaultSettings,
      ),
    };
  },
};
