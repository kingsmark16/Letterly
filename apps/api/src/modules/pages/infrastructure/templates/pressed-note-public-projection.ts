import {
  pressedNoteContentSchema,
  pressedNoteSettingsSchema,
  pressedNoteTemplate,
} from '@letterly/templates';
import type { TemplatePublicProjectionAdapter } from './public-projection';

export const pressedNotePublicProjectionAdapter: TemplatePublicProjectionAdapter =
  {
    registryKey: pressedNoteTemplate.registryKey,
    version: pressedNoteTemplate.version,
    project({ page, template: trustedTemplate, media }) {
      const content = pressedNoteContentSchema.parse(page.content);
      if (page.settings) {
        pressedNoteSettingsSchema.parse(page.settings);
      }

      return {
        displaySlug: page.displaySlug,
        canonicalSlug: page.slug,
        template: {
          registryKey: trustedTemplate.registryKey,
          key: 'pressed-note',
          version: page.templateVersion.version,
        },
        ...(content.title !== undefined ? { title: content.title } : {}),
        recipientName: content.recipientName,
        mainMessage: content.mainMessage,
        ...(content.creatorName !== undefined
          ? { creatorName: content.creatorName }
          : {}),
        ...media,
        response: { enabled: false as const },
      };
    },
  };
