import { createTemplateImplementationRegistry } from '@letterly/templates/implementation-registry';
import { templateDefinitions } from '@letterly/templates/catalog';
import { anniversaryKeepsakeDraftPolicy } from './anniversary-keepsake-draft';
import { birthdayWishDraftPolicy } from './birthday-wish-draft';
import { chooseYourHeartDraftPolicy } from './choose-your-heart-draft';
import { goldenTributeDraftPolicy } from './golden-tribute-draft';
import { monthByMonthDraftPolicy } from './month-by-month-draft';
import { pressedNoteDraftPolicy } from './pressed-note-draft';
import { secretLetterDraftPolicy } from './secret-letter-draft';
import type { TemplateDraftPolicy } from './draft-policy';

const policies = {
  'confession.secret-letter': secretLetterDraftPolicy,
  'confession.choose-your-heart': chooseYourHeartDraftPolicy,
  'birthday.birthday-wish': birthdayWishDraftPolicy,
  'anniversary.anniversary-keepsake': anniversaryKeepsakeDraftPolicy,
  'monthsary.month-by-month': monthByMonthDraftPolicy,
  'thank-you.pressed-note': pressedNoteDraftPolicy,
  'appreciation.golden-tribute': goldenTributeDraftPolicy,
} satisfies Record<
  (typeof templateDefinitions)[number]['definition']['registryKey'],
  TemplateDraftPolicy
>;

const resolveImplementation = createTemplateImplementationRegistry(
  templateDefinitions.map((entry) => entry.definition),
  policies,
);

export function resolveDraftPolicy(identity: {
  registryKey: string;
  version: number;
}): TemplateDraftPolicy | undefined {
  return resolveImplementation(identity);
}
