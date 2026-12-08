import { createTemplateImplementationRegistry } from '@letterly/templates/implementation-registry';
import { templateDefinitions } from '@letterly/templates/catalog';
import { anniversaryKeepsakePublishPolicy } from './anniversary-keepsake-publish';
import { birthdayWishPublishPolicy } from './birthday-wish-publish';
import { chooseYourHeartPublishPolicy } from './choose-your-heart-publish';
import { goldenTributePublishPolicy } from './golden-tribute-publish';
import { monthByMonthPublishPolicy } from './month-by-month-publish';
import { pressedNotePublishPolicy } from './pressed-note-publish';
import { secretLetterPublishPolicy } from './secret-letter-publish';
import type { TemplatePublishPolicy } from './publish-policy';

const policies = {
  'confession.secret-letter': secretLetterPublishPolicy,
  'confession.choose-your-heart': chooseYourHeartPublishPolicy,
  'birthday.birthday-wish': birthdayWishPublishPolicy,
  'anniversary.anniversary-keepsake': anniversaryKeepsakePublishPolicy,
  'monthsary.month-by-month': monthByMonthPublishPolicy,
  'thank-you.pressed-note': pressedNotePublishPolicy,
  'appreciation.golden-tribute': goldenTributePublishPolicy,
} satisfies Record<
  (typeof templateDefinitions)[number]['definition']['registryKey'],
  TemplatePublishPolicy
>;

const resolveImplementation = createTemplateImplementationRegistry(
  templateDefinitions.map((entry) => entry.definition),
  policies,
);

export function resolvePublishPolicy(identity: {
  registryKey: string;
  version: number;
}): TemplatePublishPolicy | undefined {
  return resolveImplementation(identity);
}
