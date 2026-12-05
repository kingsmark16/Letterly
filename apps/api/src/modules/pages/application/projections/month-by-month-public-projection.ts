import { publicSecretLetterProjectionSchema } from '@letterly/contracts/pages';
import { monthByMonthTemplate } from '@letterly/templates';
import {
  publicProjectionBase,
  type PublicProjectionAdapter,
} from './public-projection';

export const monthByMonthPublicProjection: PublicProjectionAdapter = {
  registryKey: monthByMonthTemplate.registryKey,
  version: monthByMonthTemplate.version,
  project(context) {
    const { page } = context;
    if (!('recipientName' in page) || 'publishedGraphVersion' in page) {
      throw new Error('Invalid Month by Month public projection');
    }
    return publicSecretLetterProjectionSchema.parse({
      ...publicProjectionBase(context),
      recipientName: page.recipientName,
      mainMessage: page.mainMessage,
      ...(page.title !== undefined ? { title: page.title } : {}),
      ...(page.creatorName !== undefined
        ? { creatorName: page.creatorName }
        : {}),
      sections: [],
      response: { enabled: false as const },
    });
  },
};
