import {
  goldenTributeContentSchema,
  goldenTributeSettingsSchema,
  goldenTributeTemplate,
} from '@letterly/templates';
import type { TemplatePublicProjectionAdapter } from './public-projection';

export const goldenTributePublicProjectionAdapter: TemplatePublicProjectionAdapter =
  {
    registryKey: goldenTributeTemplate.registryKey,
    version: goldenTributeTemplate.version,
    project({ page, template: trustedTemplate, media }) {
      const content = goldenTributeContentSchema.parse(page.content);
      if (page.settings) {
        goldenTributeSettingsSchema.parse(page.settings);
      }

      return {
        displaySlug: page.displaySlug,
        canonicalSlug: page.slug,
        template: {
          registryKey: trustedTemplate.registryKey,
          key: 'golden-tribute',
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
