import { publicSecretLetterProjectionSchema } from '@letterly/contracts/pages';
import { pressedNoteTemplate } from '@letterly/templates';
import {
  publicProjectionBase,
  type PublicProjectionAdapter,
} from './public-projection';

export const pressedNotePublicProjection: PublicProjectionAdapter = {
  registryKey: pressedNoteTemplate.registryKey,
  version: pressedNoteTemplate.version,
  project(context) {
    const { page } = context;
    if (!('recipientName' in page) || 'publishedGraphVersion' in page) {
      throw new Error('Invalid Pressed Note public projection');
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
