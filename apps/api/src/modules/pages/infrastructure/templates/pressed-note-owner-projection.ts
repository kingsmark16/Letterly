import {
  pressedNoteContentSchema,
  pressedNoteSettingsSchema,
  pressedNoteTemplate,
} from '@letterly/templates';
import type { TemplateOwnerProjectionAdapter } from './owner-projection';

export const pressedNoteOwnerProjectionAdapter: TemplateOwnerProjectionAdapter =
  {
    registryKey: pressedNoteTemplate.registryKey,
    version: pressedNoteTemplate.version,
    project: ({ content, privateSettings }) => ({
      content: pressedNoteContentSchema.parse(content),
      settings: pressedNoteSettingsSchema.parse(privateSettings),
    }),
    summarize({ content }) {
      const parsed = pressedNoteContentSchema.parse(content);
      const title = parsed.title?.trim();
      return {
        recipientLabel: parsed.recipientName.trim() || 'Untitled letter',
        preview: title ? { title } : {},
      };
    },
  };
