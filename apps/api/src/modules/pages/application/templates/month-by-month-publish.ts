import { monthByMonthTemplate } from '@letterly/templates';
import type { TemplatePublishPolicy } from './publish-policy';

export const monthByMonthPublishPolicy: TemplatePublishPolicy = {
  registryKey: monthByMonthTemplate.registryKey,
  version: monthByMonthTemplate.version,
  requiresOwnedJourney: false,
  acceptsContent: (content) =>
    content.recipientName.trim().length > 0 &&
    content.mainMessage.trim().length > 0,
};
