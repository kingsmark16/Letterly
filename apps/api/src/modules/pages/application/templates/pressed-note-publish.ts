import { pressedNoteTemplate } from '@letterly/templates';
import type { TemplatePublishPolicy } from './publish-policy';

export const pressedNotePublishPolicy: TemplatePublishPolicy = {
  registryKey: pressedNoteTemplate.registryKey,
  version: pressedNoteTemplate.version,
  requiresOwnedJourney: false,
  acceptsContent: (content) =>
    content.recipientName.trim().length > 0 &&
    content.mainMessage.trim().length > 0,
};
