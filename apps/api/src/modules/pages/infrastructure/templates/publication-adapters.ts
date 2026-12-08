import { createTemplateImplementationRegistry } from '@letterly/templates/implementation-registry';
import { templateDefinitions } from '@letterly/templates/catalog';
import { anniversaryKeepsakePublicationAdapter } from './anniversary-keepsake-publication';
import { birthdayWishPublicationAdapter } from './birthday-wish-publication';
import { chooseYourHeartPublicationAdapter } from './choose-your-heart-publication';
import { goldenTributePublicationAdapter } from './golden-tribute-publication';
import { monthByMonthPublicationAdapter } from './month-by-month-publication';
import { pressedNotePublicationAdapter } from './pressed-note-publication';
import { secretLetterPublicationAdapter } from './secret-letter-publication';
import type { TemplatePublicationAdapter } from './publication-adapter';

const adapters = {
  'confession.secret-letter': secretLetterPublicationAdapter,
  'confession.choose-your-heart': chooseYourHeartPublicationAdapter,
  'birthday.birthday-wish': birthdayWishPublicationAdapter,
  'anniversary.anniversary-keepsake': anniversaryKeepsakePublicationAdapter,
  'monthsary.month-by-month': monthByMonthPublicationAdapter,
  'thank-you.pressed-note': pressedNotePublicationAdapter,
  'appreciation.golden-tribute': goldenTributePublicationAdapter,
} satisfies Record<
  (typeof templateDefinitions)[number]['definition']['registryKey'],
  TemplatePublicationAdapter
>;

const resolveImplementation = createTemplateImplementationRegistry(
  templateDefinitions.map((entry) => entry.definition),
  adapters,
);

export function resolvePublicationAdapter(identity: {
  registryKey: string;
  version: number;
}): TemplatePublicationAdapter | undefined {
  return resolveImplementation(identity);
}
