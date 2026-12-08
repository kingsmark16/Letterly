import {
  pressedNoteContentSchema,
  pressedNoteSettingsSchema,
  pressedNoteTemplate,
} from '@letterly/templates';
import type { TemplateDraftPersistenceAdapter } from './draft-persistence-adapter';

export const pressedNoteDraftPersistenceAdapter: TemplateDraftPersistenceAdapter =
  {
    registryKey: pressedNoteTemplate.registryKey,
    version: pressedNoteTemplate.version,
    prepare(input) {
      if (input.journey) {
        throw new Error('Unexpected Pressed Note journey');
      }
      return {
        content: pressedNoteContentSchema.parse(input.content),
        settings: pressedNoteSettingsSchema.parse(input.settings),
        beforePage: () => Promise.resolve(),
        afterPage: () => Promise.resolve(),
      };
    },
  };
