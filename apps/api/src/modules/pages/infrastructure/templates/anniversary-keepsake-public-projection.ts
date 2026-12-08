import {
  anniversaryKeepsakeContentSchema,
  anniversaryKeepsakeSettingsSchema,
  anniversaryKeepsakeTemplate,
} from '@letterly/templates';
import type { TemplatePublicProjectionAdapter } from './public-projection';

export const anniversaryKeepsakePublicProjectionAdapter: TemplatePublicProjectionAdapter =
  {
    registryKey: anniversaryKeepsakeTemplate.registryKey,
    version: anniversaryKeepsakeTemplate.version,
    project({ page, template: trustedTemplate, media }) {
      const content = anniversaryKeepsakeContentSchema.parse(page.content);
      if (page.settings) {
        anniversaryKeepsakeSettingsSchema.parse(page.settings);
      }

      return {
        displaySlug: page.displaySlug,
        canonicalSlug: page.slug,
        template: {
          registryKey: trustedTemplate.registryKey,
          key: 'anniversary-keepsake',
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
