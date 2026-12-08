"use client";

import { useMutation } from "@tanstack/react-query";
import { Link2 } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ConfirmationDialog } from "../../../components/confirmation-dialog";
import { useEffect, useState } from "react";
import type {
  OwnerPageProjection,
  PageLifecycleResponse,
  PublishPageRequest,
} from "@letterly/contracts/pages";
import { SecretLetterRenderer } from "../../../templates/secret-letter";
import { publishPage, unpublishPage } from "../api/lifecycle";
import { type WebApiError } from "../../../lib/api/errors";
import { publicSlugSchema } from "@letterly/contracts/pages";
import styles from "./draft-editor.module.css";

const BirthdayWishRenderer = dynamic(() =>
  import("../../../templates/birthday-wish/renderer").then(
    (module) => module.BirthdayWishRenderer,
  ),
);

const AnniversaryKeepsakeRenderer = dynamic(() =>
  import("../../../templates/anniversary-keepsake/renderer").then(
    (module) => module.AnniversaryKeepsakeRenderer,
  ),
);

const MonthByMonthRenderer = dynamic(() =>
  import("../../../templates/month-by-month/renderer").then(
    (module) => module.MonthByMonthRenderer,
  ),
);

const GoldenTributeRenderer = dynamic(() =>
  import("../../../templates/golden-tribute/renderer").then(
    (module) => module.GoldenTributeRenderer,
  ),
);

const PressedNoteRenderer = dynamic(() =>
  import("../../../templates/pressed-note/renderer").then(
    (module) => module.PressedNoteRenderer,
  ),
);

interface PublishControlsProps {
  page: OwnerPageProjection;
  isDirty: boolean;
  isSaving: boolean;
  title?: string;
  recipientName: string;
  mainMessage: string;
  creatorName?: string;
  isJourney?: boolean;
  embedded?: boolean;
  showPrivatePreview?: boolean;
  showPrimaryAction?: boolean;
  showPublicLinkActions?: boolean;
  showUnpublishAction?: boolean;
  onChanged: (response: PageLifecycleResponse) => void;
}

function errorMessage(error: WebApiError | null): string | null {
  if (!error) {
    return null;
  }

  return error.message;
}

function originFromCanonicalUrl(canonicalUrl: string | null): string {
  if (!canonicalUrl) return "";

  try {
    return new URL(canonicalUrl).origin;
  } catch {
    return "";
  }
}

export function PublishControls({
  page,
  isDirty,
  isSaving,
  title,
  recipientName,
  mainMessage,
  creatorName,
  isJourney = false,
  embedded = false,
  showPrivatePreview = true,
  showPrimaryAction = true,
  showPublicLinkActions = true,
  showUnpublishAction = true,
  onChanged,
}: PublishControlsProps): React.JSX.Element {
  const [customSlug, setCustomSlug] = useState("");
  const [unpublishConfirmationOpen, setUnpublishConfirmationOpen] =
    useState(false);
  const [publicOrigin, setPublicOrigin] = useState(() =>
    originFromCanonicalUrl(page.canonicalUrl),
  );
  const [confirmed, setConfirmed] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (publicOrigin) return;
    setPublicOrigin(window.location.origin);
  }, [publicOrigin]);

  const publishMutation = useMutation<
    PageLifecycleResponse,
    WebApiError,
    PublishPageRequest
  >({
    mutationFn: (input) => publishPage(page.id, input),
    onSuccess: (response) => {
      setStatusMessage("Your letter is published and ready to share.");
      setConfirmed(false);
      onChanged(response);
    },
    onError: (error) => setStatusMessage(error.message),
  });

  const unpublishMutation = useMutation<
    PageLifecycleResponse,
    WebApiError,
    { confirm: true }
  >({
    mutationFn: (input) => unpublishPage(page.id, input),
    onSuccess: (response) => {
      setStatusMessage(
        "Your letter is unpublished. The public link is unavailable.",
      );
      setUnpublishConfirmationOpen(false);
      onChanged(response);
    },
    onError: (error) => setStatusMessage(error.message),
  });

  const isPublishing = publishMutation.isPending || unpublishMutation.isPending;
  const hasSavedContent = isJourney
    ? true
    : recipientName.trim().length > 0 && mainMessage.trim().length > 0;
  const normalizedSlug = customSlug.trim().toLowerCase();
  const canChooseSlug = page.status === "DRAFT";
  const validSlug =
    !canChooseSlug ||
    normalizedSlug.length === 0 ||
    publicSlugSchema.safeParse(normalizedSlug).success;
  const canPublish =
    !isDirty &&
    !isSaving &&
    !isPublishing &&
    hasSavedContent &&
    confirmed &&
    validSlug;
  const previewCreatorName = creatorName ?? page.content.creatorName;
  const previewTitle = title ?? page.content.title;
  function handlePublish(): void {
    if (!canPublish) {
      if (isDirty || isSaving) {
        setStatusMessage("Save your current changes before publishing.");
        return;
      }
      if (!hasSavedContent) {
        setStatusMessage(
          isJourney
            ? "Finish and save this journey before publishing."
            : "Add and save a recipient and message before publishing.",
        );
        return;
      }
      if (!validSlug) {
        setStatusMessage("Review the custom public slug before publishing.");
        document.getElementById("customSlug")?.focus();
        return;
      }
      if (!confirmed) {
        setStatusMessage("Confirm that this letter is ready to share.");
        document.getElementById("publish-confirmation")?.focus();
      }
      return;
    }

    publishMutation.mutate({
      customSlug:
        canChooseSlug && normalizedSlug.length > 0 ? normalizedSlug : null,
      confirmReady: true,
    });
  }

  function handleUnpublish(): void {
    unpublishMutation.mutate({ confirm: true });
  }

  async function copyPublicLink(): Promise<void> {
    try {
      if (!page.canonicalUrl) {
        throw new Error("Canonical URL unavailable");
      }

      await navigator.clipboard.writeText(page.canonicalUrl);
      setStatusMessage("The public link is copied to your clipboard.");
    } catch {
      setStatusMessage(
        "Copy was unavailable. Use View public letter to copy the address.",
      );
    }
  }

  return (
    <>
      <form
        id={isJourney ? undefined : "publish-letter-form"}
        className={`${styles.publishPanel} ${embedded ? styles.publishPanelEmbedded : ""}`}
        aria-labelledby="publish-heading"
        onSubmit={(event) => {
          event.preventDefault();
          handlePublish();
        }}
        noValidate
      >
        <div className={styles.publishHeading}>
          <div>
            <p className={styles.paperKicker}>
              {embedded ? "Publish" : "Preview and share"}
            </p>
            <h3 id="publish-heading">
              {page.status === "PUBLISHED"
                ? embedded
                  ? isJourney
                    ? "Share your journey"
                    : "Share your letter"
                  : isJourney
                    ? "Your journey is live."
                    : "Your letter is live."
                : isJourney
                  ? "Ready to guide visitors when you are."
                  : embedded
                    ? "Ready to publish."
                    : "Ready to share when you are."}
            </h3>
          </div>
          {page.status === "PUBLISHED" && showUnpublishAction ? (
            <button
              className={styles.unpublishHeaderButton}
              type="button"
              disabled={isPublishing}
              onClick={() => {
                unpublishMutation.reset();
                setUnpublishConfirmationOpen(true);
              }}
            >
              <span className={styles.unpublishHeaderDot} aria-hidden="true" />
              {unpublishMutation.isPending ? "Unpublishing…" : "Unpublish"}
            </button>
          ) : (
            <span className={styles.statusMark}>{page.status}</span>
          )}
        </div>

        {page.status !== "PUBLISHED" ? (
          <>
            <p className={styles.publishDescription}>
              {embedded
                ? "Choose a public link and confirm to publish."
                : isJourney
                  ? "Publishing requires a saved, valid journey. You can use the generated link or choose a memorable one."
                  : "Publishing requires saved recipient and message content. You can use the generated link or choose a memorable one."}
            </p>
            {showPrivatePreview &&
            !isJourney &&
            page.content.recipientName.trim() &&
            page.content.mainMessage.trim() ? (
              <details className={styles.previewDetails}>
                <summary>Open private preview</summary>
                <div className={styles.previewFrame}>
                  {page.template.key === "birthday-wish" ? (
                    <BirthdayWishRenderer
                      preview
                      model={{
                        ...(previewTitle !== undefined
                          ? { title: previewTitle }
                          : {}),
                        recipientName: page.content.recipientName,
                        mainMessage: page.content.mainMessage,
                        ...(previewCreatorName !== undefined
                          ? { creatorName: previewCreatorName }
                          : {}),
                        sections: [],
                        images: page.images
                          .filter(
                            (image) =>
                              image.state === "READY" && image.mediaUrl,
                          )
                          .map((image) => ({
                            imageId: image.imageId,
                            mediaUrl: image.mediaUrl as string,
                            caption: image.caption,
                          })),
                      }}
                    />
                  ) : page.template.key === "anniversary-keepsake" ? (
                    <AnniversaryKeepsakeRenderer
                      preview
                      model={{
                        ...(previewTitle !== undefined
                          ? { title: previewTitle }
                          : {}),
                        recipientName: page.content.recipientName,
                        mainMessage: page.content.mainMessage,
                        ...(previewCreatorName !== undefined
                          ? { creatorName: previewCreatorName }
                          : {}),
                        sections: [],
                        images: page.images
                          .filter(
                            (image) =>
                              image.state === "READY" && image.mediaUrl,
                          )
                          .map((image) => ({
                            imageId: image.imageId,
                            mediaUrl: image.mediaUrl as string,
                            caption: image.caption,
                          })),
                      }}
                    />
                  ) : page.template.key === "month-by-month" ? (
                    <MonthByMonthRenderer
                      preview
                      model={{
                        ...(previewTitle !== undefined
                          ? { title: previewTitle }
                          : {}),
                        recipientName: page.content.recipientName,
                        mainMessage: page.content.mainMessage,
                        ...(previewCreatorName !== undefined
                          ? { creatorName: previewCreatorName }
                          : {}),
                        sections: [],
                        images: page.images
                          .filter(
                            (image) =>
                              image.state === "READY" && image.mediaUrl,
                          )
                          .map((image) => ({
                            imageId: image.imageId,
                            mediaUrl: image.mediaUrl as string,
                            caption: image.caption,
                          })),
                      }}
                    />
                  ) : page.template.key === "pressed-note" ? (
                    <PressedNoteRenderer
                      preview
                      model={{
                        ...(previewTitle !== undefined
                          ? { title: previewTitle }
                          : {}),
                        recipientName: page.content.recipientName,
                        mainMessage: page.content.mainMessage,
                        ...(previewCreatorName !== undefined
                          ? { creatorName: previewCreatorName }
                          : {}),
                        sections: [],
                        images: page.images
                          .filter(
                            (image) =>
                              image.state === "READY" && image.mediaUrl,
                          )
                          .map((image) => ({
                            imageId: image.imageId,
                            mediaUrl: image.mediaUrl as string,
                            caption: image.caption,
                          })),
                      }}
                    />
                  ) : page.template.key === "golden-tribute" ? (
                    <GoldenTributeRenderer
                      preview
                      model={{
                        ...(previewTitle !== undefined
                          ? { title: previewTitle }
                          : {}),
                        recipientName: page.content.recipientName,
                        mainMessage: page.content.mainMessage,
                        ...(previewCreatorName !== undefined
                          ? { creatorName: previewCreatorName }
                          : {}),
                        sections: [],
                        images: page.images
                          .filter(
                            (image) =>
                              image.state === "READY" && image.mediaUrl,
                          )
                          .map((image) => ({
                            imageId: image.imageId,
                            mediaUrl: image.mediaUrl as string,
                            caption: image.caption,
                          })),
                      }}
                    />
                  ) : (
                    <SecretLetterRenderer
                      preview
                      model={{
                        ...(previewTitle !== undefined
                          ? { title: previewTitle }
                          : {}),
                        recipientName: page.content.recipientName,
                        mainMessage: page.content.mainMessage,
                        ...(previewCreatorName !== undefined
                          ? { creatorName: previewCreatorName }
                          : {}),
                        sections: [],
                        images: page.images
                          .filter(
                            (image) =>
                              image.state === "READY" && image.mediaUrl,
                          )
                          .map((image) => ({
                            imageId: image.imageId,
                            mediaUrl: image.mediaUrl as string,
                            caption: image.caption,
                          })),
                      }}
                    />
                  )}
                </div>
              </details>
            ) : null}
            {canChooseSlug ? (
              <>
                <label className={styles.publishField} htmlFor="customSlug">
                  <span className={styles.publishLabel}>
                    <span>Custom public slug</span>
                    <span>(optional)</span>
                  </span>
                  <span className={styles.slugControl}>
                    <span className={styles.slugIcon} aria-hidden="true">
                      <Link2 strokeWidth={1.7} />
                    </span>
                    <span className={styles.slugPrefix} aria-hidden="true">
                      {publicOrigin || ""}/p/
                    </span>
                    <input
                      id="customSlug"
                      value={customSlug}
                      onChange={(event) => setCustomSlug(event.target.value)}
                      placeholder={page.slug}
                      autoComplete="off"
                      aria-invalid={!validSlug}
                      aria-describedby="customSlug-help customSlug-error"
                    />
                  </span>
                </label>
                <p className={styles.fieldMeta} id="customSlug-help">
                  Lowercase letters, numbers, and single hyphens, 3 to 48
                  characters.
                </p>
                {!validSlug ? (
                  <p className={styles.fieldError} id="customSlug-error">
                    Use lowercase letters, numbers, and single hyphens.
                  </p>
                ) : null}
              </>
            ) : null}
            {isDirty ? (
              <p className={styles.publishNotice} role="status">
                Save your current changes before publishing.
              </p>
            ) : null}
            <label className={styles.confirmation}>
              <input
                id="publish-confirmation"
                type="checkbox"
                checked={confirmed}
                onChange={(event) => setConfirmed(event.target.checked)}
              />
              <span>
                {embedded
                  ? "I reviewed the preview and am ready to share."
                  : isJourney
                    ? "I have reviewed this journey and it is ready to share."
                    : "I have read the preview and this letter is ready to share."}
              </span>
            </label>
            {showPrimaryAction ? (
              <button
                className={styles.primaryButton}
                type="submit"
                disabled={!canPublish}
                aria-busy={publishMutation.isPending}
              >
                {publishMutation.isPending
                  ? "Publishing..."
                  : isJourney
                    ? "Publish journey"
                    : "Publish letter"}
              </button>
            ) : null}
          </>
        ) : (
          <>
            {!embedded ? (
              <p className={styles.publishDescription}>
                Anyone with this link can read the{" "}
                {isJourney ? "journey" : "letter"} while it is published.
              </p>
            ) : null}
            {showPublicLinkActions ? (
              <div className={styles.publicLinkRow}>
                <Link
                  className={styles.secondaryButton}
                  href={`/p/${page.slug}`}
                >
                  View public letter
                </Link>
                <button
                  className={styles.secondaryButton}
                  type="button"
                  onClick={() => void copyPublicLink()}
                >
                  Copy public link
                </button>
              </div>
            ) : null}
          </>
        )}

        {statusMessage ? (
          <p className={styles.publishStatus} role="status" aria-live="polite">
            {statusMessage}
          </p>
        ) : null}
        {errorMessage(publishMutation.error) ||
        errorMessage(unpublishMutation.error) ? (
          <p className={styles.fieldError} role="alert">
            {errorMessage(publishMutation.error) ??
              errorMessage(unpublishMutation.error)}
          </p>
        ) : null}
      </form>
      <ConfirmationDialog
        open={unpublishConfirmationOpen}
        onOpenChange={setUnpublishConfirmationOpen}
        title={isJourney ? "Unpublish this journey?" : "Unpublish this letter?"}
        description="The public link will stop working immediately. You can publish it again later."
        confirmLabel="Unpublish"
        cancelLabel="Keep published"
        pendingLabel="Unpublishing..."
        pending={isPublishing}
        error={errorMessage(unpublishMutation.error)}
        onConfirm={handleUnpublish}
      />
    </>
  );
}
