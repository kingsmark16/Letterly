import { SecretLetterContent, SecretLetterSettings } from '@letterly/templates';

export type PageStatus = 'DRAFT' | 'PUBLISHED' | 'UNPUBLISHED' | 'ARCHIVED';

export type ListPagesStatus = PageStatus | 'ALL';

export interface TemplateSummary {
  id: string;
  key: string;
  name: string;
  templateVersionId: string;
  version: number;
  registryKey: string;
}

export interface OwnerPage {
  id: string;
  creatorId: string;
  slug: string;
  displaySlug: string;
  status: PageStatus;
  contentVersion: number;
  /** Safe owner only indicator. Encrypted password material never leaves persistence. */
  passwordProtected?: boolean;
  content: SecretLetterContent;
  settings: SecretLetterSettings;
  template: TemplateSummary;
  images?: OwnerPageImage[];
  audio?: OwnerPageAudio;
  audioLink?: OwnerPageAudioLink;
  audioSourceOptions?: { upload: boolean; youtube: boolean };
  audioRetry?: OwnerPageAudio;
  createdAt: Date;
  updatedAt: Date;
}

export interface OwnerPageAudio {
  audioId: string;
  state: PageAudioState;
  title: string;
  sourceMimeType: string;
  sourceByteSize: number;
  durationMilliseconds: number | null;
  failureCode: string | null;
}

export interface OwnerPageAudioLink {
  id: string;
  provider: 'YOUTUBE';
  videoId: string;
  displayTitle: string;
  durationSeconds: number | null;
  metadataExpiresAt: string | null;
}

export type PageImageState =
  'UPLOADING' | 'VERIFYING' | 'SANITIZING' | 'READY' | 'FAILED' | 'EXPIRED';

export type PageAudioState =
  'UPLOADING' | 'VERIFYING' | 'READY' | 'FAILED' | 'EXPIRED';

export interface OwnerPageImage {
  imageId: string;
  state: PageImageState;
  attached: boolean;
  sortOrder: number | null;
  mediaUrl: string | null;
  caption: string | null;
  failureCode: string | null;
  expiresAt: Date | null;
}

export interface PublicPageImage {
  imageId: string;
  mediaUrl: string;
  caption: string | null;
}

export interface PageSummary {
  id: string;
  recipientLabel: string;
  status: PageStatus;
  contentVersion: number;
  preview?: {
    title?: string;
    firstQuestion?: {
      prompt: string;
      choices: { key: string; label: string }[];
    };
  };
  template: TemplateSummary;
  createdAt: Date;
  updatedAt: Date;
}

export type DraftSummary = PageSummary;

export interface PageCursor {
  updatedAt: Date;
  id: string;
}

export interface PublicPageBase {
  displaySlug: string;
  canonicalSlug: string;
  template: {
    registryKey?: string;
    key: string;
    version: number;
  };
  images?: PublicPageImage[];
  audio?: {
    mediaUrl: string;
    title: string;
    durationMilliseconds: number | null;
  };
  audioLink?: OwnerPageAudioLink;
  response?:
    | { enabled: false }
    | {
        enabled: true;
        requiredAnswers: boolean;
        visitorMessageEnabled: boolean;
        visitorMessagePrompt: string;
        visitorMessagePrivacyText: string;
        visitorMessageMaxLength: number;
        textAnswerMaxLength: number;
        questions?: Array<{
          id: string;
          type: 'CHOICE' | 'PLAIN_MESSAGE';
          prompt: string;
          displayOrder: number;
          /** @deprecated Legacy graph fields accepted only for old projections. */
          endsJourney?: boolean;
          /** @deprecated Legacy graph fields accepted only for old projections. */
          nextQuestionId?: string | null;
          choices: Array<{
            id: string;
            label: string;
            displayOrder: number;
            /** @deprecated Legacy graph fields accepted only for old projections. */
            endsJourney?: boolean;
            /** @deprecated Legacy graph fields accepted only for old projections. */
            nextQuestionId?: string | null;
          }>;
        }>;
      };
}

export interface PublicSecretLetterPage extends PublicPageBase {
  template: {
    registryKey?: string;
    key:
      | 'secret-letter'
      | 'birthday-wish'
      | 'anniversary-keepsake'
      | 'month-by-month'
      | 'pressed-note'
      | 'golden-tribute';
    version: number;
  };
  title?: string;
  recipientName: string;
  mainMessage: string;
  creatorName?: string;
}

export interface PublicChooseYourHeartPage extends PublicPageBase {
  template: {
    registryKey?: string;
    key: 'choose-your-heart';
    version: number;
  };
  letter?: {
    title?: string;
    recipientName: string;
    mainMessage: string;
    creatorName?: string;
  };
  publishedGraphVersion: number;
  rootQuestionKey: string;
  maxDepth: number;
  questions: Array<{
    key: string;
    prompt: string;
    displayOrder: number;
    choices: Array<{
      key: string;
      label: string;
      displayOrder: number;
      nextQuestionKey: string | null;
      outcomeKey: string | null;
    }>;
  }>;
  outcomes: Array<{
    key: string;
    title: string;
    resultMessage: string;
    displayOrder: number;
  }>;
}

export type PublicPage = PublicSecretLetterPage | PublicChooseYourHeartPage;
