import { createTemplateImplementationRegistry } from '@letterly/templates/implementation-registry';
import { templateDefinitions } from '@letterly/templates/catalog';
import { anniversaryKeepsakePublicProjectionAdapter } from './anniversary-keepsake-public-projection';
import { birthdayWishPublicProjectionAdapter } from './birthday-wish-public-projection';
import { chooseYourHeartPublicProjectionAdapter } from './choose-your-heart-public-projection';
import { goldenTributePublicProjectionAdapter } from './golden-tribute-public-projection';
import { monthByMonthPublicProjectionAdapter } from './month-by-month-public-projection';
import { pressedNotePublicProjectionAdapter } from './pressed-note-public-projection';
import { secretLetterPublicProjectionAdapter } from './secret-letter-public-projection';
import type { TemplatePublicProjectionAdapter } from './public-projection';

const adapters = {
  'confession.secret-letter': secretLetterPublicProjectionAdapter,
  'confession.choose-your-heart': chooseYourHeartPublicProjectionAdapter,
  'birthday.birthday-wish': birthdayWishPublicProjectionAdapter,
  'anniversary.anniversary-keepsake':
    anniversaryKeepsakePublicProjectionAdapter,
  'monthsary.month-by-month': monthByMonthPublicProjectionAdapter,
  'thank-you.pressed-note': pressedNotePublicProjectionAdapter,
  'appreciation.golden-tribute': goldenTributePublicProjectionAdapter,
} satisfies Record<
  (typeof templateDefinitions)[number]['definition']['registryKey'],
  TemplatePublicProjectionAdapter
>;

const resolveImplementation = createTemplateImplementationRegistry(
  templateDefinitions.map((entry) => entry.definition),
  adapters,
);

export function resolvePublicProjectionAdapter(identity: {
  registryKey: string;
  version: number;
}): TemplatePublicProjectionAdapter | undefined {
  return resolveImplementation(identity);
}
