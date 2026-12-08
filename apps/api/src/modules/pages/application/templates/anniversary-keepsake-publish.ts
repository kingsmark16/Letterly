import { anniversaryKeepsakeTemplate } from '@letterly/templates';
import type { TemplatePublishPolicy } from './publish-policy';

export const anniversaryKeepsakePublishPolicy: TemplatePublishPolicy = {
  registryKey: anniversaryKeepsakeTemplate.registryKey,
  version: anniversaryKeepsakeTemplate.version,
  requiresOwnedJourney: false,
  acceptsContent: (content) =>
    content.recipientName.trim().length > 0 &&
    content.mainMessage.trim().length > 0,
};
