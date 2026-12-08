import { goldenTributeTemplate } from '@letterly/templates';
import type { TemplatePublicationAdapter } from './publication-adapter';

export const goldenTributePublicationAdapter: TemplatePublicationAdapter = {
  registryKey: goldenTributeTemplate.registryKey,
  version: goldenTributeTemplate.version,
  prepare: () =>
    Promise.resolve({
      incrementsContentVersion: false,
      commit: () => Promise.resolve(),
    }),
};
