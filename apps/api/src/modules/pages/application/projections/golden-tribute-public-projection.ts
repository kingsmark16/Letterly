import { publicSecretLetterProjectionSchema } from '@letterly/contracts/pages';
import { goldenTributeTemplate } from '@letterly/templates';
import {
  publicProjectionBase,
  type PublicProjectionAdapter,
} from './public-projection';

export const goldenTributePublicProjection: PublicProjectionAdapter = {
  registryKey: goldenTributeTemplate.registryKey,
  version: goldenTributeTemplate.version,
  project(context) {
    const { page } = context;
    if (!('recipientName' in page) || 'publishedGraphVersion' in page) {
      throw new Error('Invalid Golden Tribute public projection');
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
