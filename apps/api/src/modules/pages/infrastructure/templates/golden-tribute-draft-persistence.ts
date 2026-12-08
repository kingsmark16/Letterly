import {
  goldenTributeContentSchema,
  goldenTributeSettingsSchema,
  goldenTributeTemplate,
} from '@letterly/templates';
import type { TemplateDraftPersistenceAdapter } from './draft-persistence-adapter';

export const goldenTributeDraftPersistenceAdapter: TemplateDraftPersistenceAdapter =
  {
    registryKey: goldenTributeTemplate.registryKey,
    version: goldenTributeTemplate.version,
    prepare(input) {
      if (input.journey) {
        throw new Error('Unexpected Golden Tribute journey');
      }
      return {
        content: goldenTributeContentSchema.parse(input.content),
        settings: goldenTributeSettingsSchema.parse(input.settings),
        beforePage: () => Promise.resolve(),
        afterPage: () => Promise.resolve(),
      };
    },
  };
