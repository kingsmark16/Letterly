import {
  anniversaryKeepsakeContentSchema,
  anniversaryKeepsakeSettingsSchema,
  anniversaryKeepsakeTemplate,
} from '@letterly/templates';
import type { TemplateOwnerProjectionAdapter } from './owner-projection';

export const anniversaryKeepsakeOwnerProjectionAdapter: TemplateOwnerProjectionAdapter =
  {
    registryKey: anniversaryKeepsakeTemplate.registryKey,
    version: anniversaryKeepsakeTemplate.version,
    project: ({ content, privateSettings }) => ({
      content: anniversaryKeepsakeContentSchema.parse(content),
      settings: anniversaryKeepsakeSettingsSchema.parse(privateSettings),
    }),
    summarize({ content }) {
      const parsed = anniversaryKeepsakeContentSchema.parse(content);
      const title = parsed.title?.trim();
      return {
        recipientLabel: parsed.recipientName.trim() || 'Untitled letter',
        preview: title ? { title } : {},
      };
    },
  };
