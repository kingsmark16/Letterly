import {
  monthByMonthContentSchema,
  monthByMonthSettingsSchema,
  monthByMonthTemplate,
} from '@letterly/templates';
import type { TemplatePublicProjectionAdapter } from './public-projection';

export const monthByMonthPublicProjectionAdapter: TemplatePublicProjectionAdapter =
  {
    registryKey: monthByMonthTemplate.registryKey,
    version: monthByMonthTemplate.version,
    project({ page, template: trustedTemplate, media }) {
      const content = monthByMonthContentSchema.parse(page.content);
      if (page.settings) {
        monthByMonthSettingsSchema.parse(page.settings);
      }

      return {
        displaySlug: page.displaySlug,
        canonicalSlug: page.slug,
        template: {
          registryKey: trustedTemplate.registryKey,
          key: 'month-by-month',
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
