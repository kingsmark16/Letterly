import {
  monthByMonthContentSchema,
  monthByMonthSettingsSchema,
  monthByMonthTemplate,
} from '@letterly/templates';
import type { TemplateOwnerProjectionAdapter } from './owner-projection';

export const monthByMonthOwnerProjectionAdapter: TemplateOwnerProjectionAdapter =
  {
    registryKey: monthByMonthTemplate.registryKey,
    version: monthByMonthTemplate.version,
    project: ({ content, privateSettings }) => ({
      content: monthByMonthContentSchema.parse(content),
      settings: monthByMonthSettingsSchema.parse(privateSettings),
    }),
    summarize({ content }) {
      const parsed = monthByMonthContentSchema.parse(content);
      const title = parsed.title?.trim();
      return {
        recipientLabel: parsed.recipientName.trim() || 'Untitled letter',
        preview: title ? { title } : {},
      };
    },
  };
