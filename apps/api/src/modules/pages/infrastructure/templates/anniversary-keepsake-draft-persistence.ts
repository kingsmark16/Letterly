import {
  anniversaryKeepsakeContentSchema,
  anniversaryKeepsakeSettingsSchema,
  anniversaryKeepsakeTemplate,
} from '@letterly/templates';
import type { TemplateDraftPersistenceAdapter } from './draft-persistence-adapter';

export const anniversaryKeepsakeDraftPersistenceAdapter: TemplateDraftPersistenceAdapter =
  {
    registryKey: anniversaryKeepsakeTemplate.registryKey,
    version: anniversaryKeepsakeTemplate.version,
    prepare(input) {
      if (input.journey) {
        throw new Error('Unexpected Anniversary Keepsake journey');
      }
      return {
        content: anniversaryKeepsakeContentSchema.parse(input.content),
        settings: anniversaryKeepsakeSettingsSchema.parse(input.settings),
        beforePage: () => Promise.resolve(),
        afterPage: () => Promise.resolve(),
      };
    },
  };
