import { publicSecretLetterProjectionSchema } from '@letterly/contracts/pages';
import { anniversaryKeepsakeTemplate } from '@letterly/templates';
import {
  publicProjectionBase,
  type PublicProjectionAdapter,
} from './public-projection';

export const anniversaryKeepsakePublicProjection: PublicProjectionAdapter = {
  registryKey: anniversaryKeepsakeTemplate.registryKey,
  version: anniversaryKeepsakeTemplate.version,
  project(context) {
    const { page } = context;
    if (!('recipientName' in page) || 'publishedGraphVersion' in page) {
      throw new Error('Invalid Anniversary Keepsake public projection');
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
