import { pressedNoteTemplate } from '@letterly/templates';
import type { TemplatePublicationAdapter } from './publication-adapter';

export const pressedNotePublicationAdapter: TemplatePublicationAdapter = {
  registryKey: pressedNoteTemplate.registryKey,
  version: pressedNoteTemplate.version,
  prepare: () =>
    Promise.resolve({
      incrementsContentVersion: false,
      commit: () => Promise.resolve(),
    }),
};
