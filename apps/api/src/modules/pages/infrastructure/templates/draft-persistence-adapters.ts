import { createTemplateImplementationRegistry } from '@letterly/templates/implementation-registry';
import { templateDefinitions } from '@letterly/templates/catalog';
import { anniversaryKeepsakeDraftPersistenceAdapter } from './anniversary-keepsake-draft-persistence';
import { birthdayWishDraftPersistenceAdapter } from './birthday-wish-draft-persistence';
import { chooseYourHeartDraftPersistenceAdapter } from './choose-your-heart-draft-persistence';
import type { TemplateDraftPersistenceAdapter } from './draft-persistence-adapter';
import { goldenTributeDraftPersistenceAdapter } from './golden-tribute-draft-persistence';
import { monthByMonthDraftPersistenceAdapter } from './month-by-month-draft-persistence';
import { pressedNoteDraftPersistenceAdapter } from './pressed-note-draft-persistence';
import { secretLetterDraftPersistenceAdapter } from './secret-letter-draft-persistence';

const adapters = {
  'confession.secret-letter': secretLetterDraftPersistenceAdapter,
  'confession.choose-your-heart': chooseYourHeartDraftPersistenceAdapter,
  'birthday.birthday-wish': birthdayWishDraftPersistenceAdapter,
  'anniversary.anniversary-keepsake':
    anniversaryKeepsakeDraftPersistenceAdapter,
  'monthsary.month-by-month': monthByMonthDraftPersistenceAdapter,
  'thank-you.pressed-note': pressedNoteDraftPersistenceAdapter,
  'appreciation.golden-tribute': goldenTributeDraftPersistenceAdapter,
} satisfies Record<
  (typeof templateDefinitions)[number]['definition']['registryKey'],
  TemplateDraftPersistenceAdapter
>;

const resolveImplementation = createTemplateImplementationRegistry(
  templateDefinitions.map((entry) => entry.definition),
  adapters,
);

export function resolveDraftPersistenceAdapter(identity: {
  registryKey: string;
  version: number;
}): TemplateDraftPersistenceAdapter | undefined {
  return resolveImplementation(identity);
}
