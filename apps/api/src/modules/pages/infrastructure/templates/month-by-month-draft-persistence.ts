import {
  monthByMonthContentSchema,
  monthByMonthSettingsSchema,
  monthByMonthTemplate,
} from '@letterly/templates';
import type { TemplateDraftPersistenceAdapter } from './draft-persistence-adapter';

export const monthByMonthDraftPersistenceAdapter: TemplateDraftPersistenceAdapter =
  {
    registryKey: monthByMonthTemplate.registryKey,
    version: monthByMonthTemplate.version,
    prepare(input) {
      if (input.journey) {
        throw new Error('Unexpected Month by Month journey');
      }
      return {
        content: monthByMonthContentSchema.parse(input.content),
        settings: monthByMonthSettingsSchema.parse(input.settings),
        beforePage: () => Promise.resolve(),
        afterPage: () => Promise.resolve(),
      };
    },
  };
