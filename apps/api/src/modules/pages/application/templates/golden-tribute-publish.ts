import { goldenTributeTemplate } from '@letterly/templates';
import type { TemplatePublishPolicy } from './publish-policy';

export const goldenTributePublishPolicy: TemplatePublishPolicy = {
  registryKey: goldenTributeTemplate.registryKey,
  version: goldenTributeTemplate.version,
  requiresOwnedJourney: false,
  acceptsContent: (content) =>
    content.recipientName.trim().length > 0 &&
    content.mainMessage.trim().length > 0,
};
