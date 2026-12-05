import {
  pressedNoteContentSchema,
  pressedNoteSettingsSchema,
  pressedNoteTemplate,
} from '@letterly/templates';
import type { TemplateDraftPolicy } from './draft-policy';
import { updateLetterContent } from './letter-content';

export const pressedNoteDraftPolicy: TemplateDraftPolicy = {
  registryKey: pressedNoteTemplate.registryKey,
  version: pressedNoteTemplate.version,
  update: updateLetterContent,
  initialize(command) {
    return {
      content: pressedNoteContentSchema.parse({
        ...pressedNoteTemplate.defaultContent,
        recipientName:
          command.recipientName ??
          pressedNoteTemplate.defaultContent.recipientName,
        mainMessage:
          command.mainMessage ?? pressedNoteTemplate.defaultContent.mainMessage,
        ...(command.title !== undefined ? { title: command.title } : {}),
        ...(command.creatorName !== undefined
          ? { creatorName: command.creatorName }
          : {}),
      }),
      settings: pressedNoteSettingsSchema.parse(
        pressedNoteTemplate.defaultSettings,
      ),
    };
  },
};
