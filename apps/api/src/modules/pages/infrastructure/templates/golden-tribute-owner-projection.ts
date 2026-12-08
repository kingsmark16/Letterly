import {
  goldenTributeContentSchema,
  goldenTributeSettingsSchema,
  goldenTributeTemplate,
} from '@letterly/templates';
import type { TemplateOwnerProjectionAdapter } from './owner-projection';

export const goldenTributeOwnerProjectionAdapter: TemplateOwnerProjectionAdapter =
  {
    registryKey: goldenTributeTemplate.registryKey,
    version: goldenTributeTemplate.version,
    project: ({ content, privateSettings }) => ({
      content: goldenTributeContentSchema.parse(content),
      settings: goldenTributeSettingsSchema.parse(privateSettings),
    }),
    summarize({ content }) {
      const parsed = goldenTributeContentSchema.parse(content);
      const title = parsed.title?.trim();
      return {
        recipientLabel: parsed.recipientName.trim() || 'Untitled letter',
        preview: title ? { title } : {},
      };
    },
  };
