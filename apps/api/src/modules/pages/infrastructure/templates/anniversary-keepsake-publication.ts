import { anniversaryKeepsakeTemplate } from '@letterly/templates';
import type { TemplatePublicationAdapter } from './publication-adapter';

export const anniversaryKeepsakePublicationAdapter: TemplatePublicationAdapter =
  {
    registryKey: anniversaryKeepsakeTemplate.registryKey,
    version: anniversaryKeepsakeTemplate.version,
    prepare: () =>
      Promise.resolve({
        incrementsContentVersion: false,
        commit: () => Promise.resolve(),
      }),
  };
