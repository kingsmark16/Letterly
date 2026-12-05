import { monthByMonthTemplate } from '@letterly/templates';
import type { TemplatePublicationAdapter } from './publication-adapter';

export const monthByMonthPublicationAdapter: TemplatePublicationAdapter = {
  registryKey: monthByMonthTemplate.registryKey,
  version: monthByMonthTemplate.version,
  prepare: () =>
    Promise.resolve({
      incrementsContentVersion: false,
      commit: () => Promise.resolve(),
    }),
};
