import { createTemplateImplementationRegistry } from '@letterly/templates/implementation-registry';
import { templateDefinitions } from '@letterly/templates/catalog';
import { anniversaryKeepsakePublicProjection } from './anniversary-keepsake-public-projection';
import { birthdayWishPublicProjection } from './birthday-wish-public-projection';
import { chooseYourHeartPublicProjection } from './choose-your-heart-public-projection';
import { goldenTributePublicProjection } from './golden-tribute-public-projection';
import { monthByMonthPublicProjection } from './month-by-month-public-projection';
import { pressedNotePublicProjection } from './pressed-note-public-projection';
import type { PublicProjectionAdapter } from './public-projection';
import { secretLetterPublicProjection } from './secret-letter-public-projection';

const adapters = {
  'confession.secret-letter': secretLetterPublicProjection,
  'confession.choose-your-heart': chooseYourHeartPublicProjection,
  'birthday.birthday-wish': birthdayWishPublicProjection,
  'anniversary.anniversary-keepsake': anniversaryKeepsakePublicProjection,
  'monthsary.month-by-month': monthByMonthPublicProjection,
  'thank-you.pressed-note': pressedNotePublicProjection,
  'appreciation.golden-tribute': goldenTributePublicProjection,
} satisfies Record<
  (typeof templateDefinitions)[number]['definition']['registryKey'],
  PublicProjectionAdapter
>;

const resolveImplementation = createTemplateImplementationRegistry(
  templateDefinitions.map((entry) => entry.definition),
  adapters,
);

export function resolvePublicProjectionAdapter(identity: {
  registryKey: string;
  version: number;
}): PublicProjectionAdapter | undefined {
  return resolveImplementation(identity);
}
