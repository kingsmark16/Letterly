"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode, RefObject } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { PageAudioLink } from "@letterly/contracts/pages";
import type { SecretLetterRenderModel } from "@letterly/templates";
import { SecretLetterAudioPlayer } from "../secret-letter/audio-player";
import { getAudioPlayerToneClassName } from "../secret-letter/audio-player-tones";
import { paginateMessage } from "../secret-letter/message-pagination";
import { PressedNoteFirstSection } from "./first-section";
import { SealedPocketCover } from "./sealed-pocket-cover";
import styles from "./renderer.module.css";
import { usePressedNoteOpening } from "./use-pressed-note-opening";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export type PressedNoteRendererProps =
  | {
      model: SecretLetterRenderModel;
      preview?: boolean;
      showAudioPlayerWhenEmpty?: boolean;
      autoOpen?: boolean;
      skipOpening?: boolean;
      previewScrollContainerRef?: RefObject<HTMLElement | null>;
      afterQuestion?: ReactNode;
      audioUrl?: string;
      audioTitle?: string;
      audioDurationMilliseconds?: number | null;
      audioLink?: PageAudioLink;
      audioMetadataUrl?: string;
      recipientName?: never;
      locked?: false;
      openingContent?: never;
    }
  | {
      model?: never;
      preview?: boolean;
      showAudioPlayerWhenEmpty?: never;
      autoOpen?: never;
      skipOpening?: never;
      previewScrollContainerRef?: never;
      afterQuestion?: never;
      audioUrl?: never;
      audioTitle?: never;
      audioDurationMilliseconds?: never;
      audioLink?: never;
      audioMetadataUrl?: never;
      recipientName?: string;
      locked: true;
      openingContent: ReactNode;
    };

type PressedNoteMemoryItem = {
  id: string;
  src: string;
  caption: string;
};

const gratitudeHighlights = [
  {
    number: "NOTE 1",
    tag: "Kindness",
    title: "For showing up when it mattered",
    detail:
      "The steady support and generosity you offered without ever needing to be asked twice.",
  },
  {
    number: "NOTE 2",
    tag: "Presence",
    title: "For every thoughtful gesture",
    detail:
      "The quiet details, patience, and care that make ordinary days feel noticeably lighter.",
  },
  {
    number: "NOTE 3",
    tag: "Gratitude",
    title: "For leaving things brighter",
    detail:
      "A lasting reminder that your kindness does not go unnoticed and stays appreciated long after.",
  },
] as const;

function BotanicalMarkIcon(): React.JSX.Element {
  return (
    <svg
      className={styles.inlineLeafIcon}
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M2.5 11.5C3.8 8.2 6.6 4.6 11.5 2.5C10.8 7.2 8.2 10.1 2.5 11.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function PressedLeafButtonIcon(): React.JSX.Element {
  return (
    <svg
      className={styles.sealIcon}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4.5 15.5C6.2 10.8 9.6 6.8 15.5 4.5C14.6 10.2 11.2 13.8 4.5 15.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 15.5L11.5 8.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PressedNoteMemoryGallery({
  memories,
  failedImageIds,
  onImageError,
}: {
  memories: PressedNoteMemoryItem[];
  failedImageIds: Set<string>;
  onImageError: (imageId: string) => void;
}): React.JSX.Element {
  return (
    <section
      className={styles.memorySection}
      data-letter-memory-gallery
      aria-label="Thank you memory gallery"
    >
      <div className={styles.sectionHeaderRow}>
        <div>
          <p className={styles.sectionEyebrow}>
            Botanical Contact Sheet · Shared Moments
          </p>
          <h2 className={styles.sectionHeading}>Moments worth thanking</h2>
        </div>
        <p className={styles.sectionSubhint}>
          {memories.length} {memories.length === 1 ? "frame" : "frames"} kept in
          this note
        </p>
      </div>

      <ul className={styles.memoryGrid} aria-label="Thank you memories">
        {memories.map((memory, index) => {
          const hasFailed = failedImageIds.has(memory.id);
          return (
            <li key={memory.id} className={styles.memoryCard} data-memory-card>
              <div className={styles.memoryMeta}>
                <span>FRAME {index + 1}</span>
                <span>BOTANICAL ARCHIVE</span>
              </div>
              <div className={styles.memoryViewport}>
                {hasFailed ? (
                  <div className={styles.memoryFallback} role="status">
                    This image is unavailable right now.
                  </div>
                ) : (
                  <Image
                    className={styles.memoryImage}
                    src={memory.src}
                    alt={memory.caption}
                    width={720}
                    height={480}
                    sizes="(max-width: 720px) 86vw, (max-width: 1040px) 29vw, 280px"
                    loading="lazy"
                    decoding="async"
                    unoptimized
                    onError={() => onImageError(memory.id)}
                  />
                )}
              </div>
              <p className={styles.memoryCaption}>{memory.caption}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function PressedNoteLetterSheet({
  message,
  recipientName,
  creatorName,
  hydrated,
}: {
  message: string;
  recipientName?: string;
  creatorName?: string;
  hydrated: boolean;
}): React.JSX.Element {
  const sheetRef = useRef<HTMLElement>(null);
  const [pressed, setPressed] = useState(false);
  const [pageIndex, setPageIndex] = useState(0);

  const pages = useMemo(() => paginateMessage(message), [message]);
  const totalPages = pages.length;
  const activePageIndex = Math.min(pageIndex, Math.max(totalPages - 1, 0));
  const activeText = hydrated ? (pages[activePageIndex] ?? "") : message;

  useEffect(() => {
    setPageIndex(0);
  }, [message]);

  const paragraphs = useMemo(() => {
    const split = activeText
      .split(/\n{2,}/)
      .map((item) => item.trim())
      .filter(Boolean);
    return split.length > 0 ? split : [activeText.trim() || "Thank you!"];
  }, [activeText]);

  const cleanRecipient = recipientName?.trim() || "Someone Special";
  const cleanCreator = creatorName?.trim() || "With gratitude";

  const { contextSafe } = useGSAP({ scope: sheetRef });

  const handleTogglePress = contextSafe((): void => {
    setPressed((prev) => !prev);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const button = sheetRef.current?.querySelector<HTMLElement>(
      "[data-pn-press-btn]",
    );
    if (button) {
      gsap.fromTo(
        button,
        { scale: 0.93 },
        {
          scale: 1,
          duration: 0.34,
          ease: "back.out(2)",
          overwrite: true,
        },
      );
    }
  });

  return (
    <section
      ref={sheetRef}
      className={styles.letterSection}
      data-pn-letter-sheet
      aria-label="Thank you letter"
    >
      <div className={styles.letterPaper} data-message-reader>
        <div className={styles.paperInnerBorder} aria-hidden="true" />

        <div className={styles.paperHeaderRow}>
          <div>
            <p className={styles.paperKicker}>The Gratitude Note</p>
            <h2 className={styles.paperHeading}>
              Written with heartfelt thanks
            </h2>
          </div>
          <span className={styles.paperBadge}>Cotton Linen</span>
        </div>

        <p className={styles.paperSalutation}>Dear {cleanRecipient},</p>

        <div
          className={styles.paperBody}
          data-message-full
          data-message-page={activePageIndex}
        >
          {paragraphs.map((paragraph, index) => (
            <p key={index} className={styles.paperParagraph}>
              {paragraph}
            </p>
          ))}
        </div>

        {hydrated && totalPages > 1 ? (
          <nav
            className={styles.paperPagination}
            aria-label="Thank you letter pages"
          >
            <button
              type="button"
              className={styles.paperPageBtn}
              onClick={() => setPageIndex((prev) => Math.max(0, prev - 1))}
              disabled={activePageIndex === 0}
              aria-label="Go to previous letter page"
            >
              Previous page
            </button>
            <span className={styles.paperPageIndicator} aria-live="polite">
              Page {activePageIndex + 1} of {totalPages}
            </span>
            <button
              type="button"
              className={styles.paperPageBtn}
              onClick={() =>
                setPageIndex((prev) => Math.min(totalPages - 1, prev + 1))
              }
              disabled={activePageIndex === totalPages - 1}
              aria-label="Go to next letter page"
            >
              Next page
            </button>
          </nav>
        ) : null}

        <div className={styles.paperFooterRow}>
          <div className={styles.paperSignoff}>
            <span className={styles.paperSignoffLabel}>
              With heartfelt thanks,
            </span>
            <span className={styles.paperSignoffName}>{cleanCreator}</span>
          </div>

          <button
            type="button"
            className={styles.sageSealButton}
            data-pn-press-btn
            aria-pressed={pressed}
            onClick={handleTogglePress}
          >
            <PressedLeafButtonIcon />
            <span>
              {pressed ? "Leaf pressed in thanks" : "Press a leaf on this note"}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}

function PreviewFooter(): React.JSX.Element {
  return (
    <footer className={styles.previewFooter}>
      <p>Sample preview of the Pressed Note design on Letterly.</p>
      <Link className={styles.previewFooterLink} href="/templates">
        Explore more designs
      </Link>
    </footer>
  );
}

export function PressedNoteRenderer(
  props: PressedNoteRendererProps,
): React.JSX.Element {
  const locked = props.locked === true;
  const preview = props.preview === true;
  const model = locked ? undefined : props.model;
  const showAudioPlayerWhenEmpty = locked
    ? false
    : props.showAudioPlayerWhenEmpty === true;
  const autoOpen = locked ? false : props.autoOpen === true;
  const skipOpening = locked ? false : props.skipOpening === true;
  const afterQuestion = locked ? undefined : props.afterQuestion;
  const audioUrl = locked ? undefined : props.audioUrl;
  const audioTitle = locked ? undefined : props.audioTitle;
  const audioDurationMilliseconds = locked
    ? undefined
    : props.audioDurationMilliseconds;
  const audioLink = locked ? undefined : props.audioLink;
  const audioMetadataUrl = locked ? undefined : props.audioMetadataUrl;

  const rootRef = useRef<HTMLDivElement>(null);
  const readerHeadingRef = useRef<HTMLHeadingElement>(null);

  const [hydrated, setHydrated] = useState(false);
  const [clientReady, setClientReady] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [activeNoteIndex, setActiveNoteIndex] = useState(0);
  const [failedImageIds, setFailedImageIds] = useState<Set<string>>(
    () => new Set(),
  );

  useIsomorphicLayoutEffect(() => {
    setHydrated(true);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(media.matches);
    setClientReady(true);

    const onChange = (event: MediaQueryListEvent): void => {
      setReduceMotion(event.matches);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const initialOpened = !locked && (autoOpen || skipOpening);
  const { opened, opening, resetting, revealed, openNote, tuckNoteBack } =
    usePressedNoteOpening({
      rootRef,
      readerHeadingRef,
      initialOpened,
      locked,
      hydrated,
      clientReady,
      reduceMotion,
      preview,
    });

  const stageRecipient =
    (locked ? props.recipientName : model?.recipientName)?.trim() ||
    "Someone Special";
  const letterTitle = model?.title?.trim() || "Thank you for being here";

  const memoryCards = useMemo<PressedNoteMemoryItem[]>(() => {
    if (!model?.images || model.images.length === 0) return [];
    return model.images.map((image, index) => ({
      id: image.imageId,
      src: image.mediaUrl,
      caption: image.caption?.trim() || `Thank you memory ${index + 1}`,
    }));
  }, [model?.images]);

  useGSAP(
    () => {
      if (
        locked ||
        !hydrated ||
        !opened ||
        !revealed ||
        reduceMotion ||
        (preview && !props.previewScrollContainerRef?.current)
      ) {
        return;
      }

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const scroller = props.previewScrollContainerRef?.current ?? undefined;
        const viewportBottom = scroller
          ? scroller.getBoundingClientRect().bottom
          : window.innerHeight * 0.92;
        const sections = Array.from(
          rootRef.current?.querySelectorAll<HTMLElement>(
            "[data-pn-notes], [data-letter-memory-gallery], [data-pn-letter-sheet]",
          ) ?? [],
        );

        sections.forEach((section) => {
          // Avoid flashing sections already visible immediately after opening.
          if (section.getBoundingClientRect().top <= viewportBottom) {
            return;
          }

          const cards = Array.from(
            section.querySelectorAll<HTMLElement>("[data-memory-card]"),
          );

          gsap.fromTo(
            section,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              ease: "power2.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: section,
                scroller,
                start: "top 90%",
                once: true,
              },
            },
          );

          if (cards.length > 0) {
            gsap.fromTo(
              cards,
              { opacity: 0, y: 14 },
              {
                opacity: 1,
                y: 0,
                duration: 0.36,
                stagger: 0.06,
                ease: "power2.out",
                clearProps: "transform",
                scrollTrigger: {
                  trigger: section,
                  scroller,
                  start: "top 88%",
                  once: true,
                },
              },
            );
          }
        });

        ScrollTrigger.refresh();
      });

      return () => media.revert();
    },
    {
      scope: rootRef,
      dependencies: [
        hydrated,
        locked,
        opened,
        preview,
        props.previewScrollContainerRef,
        reduceMotion,
        revealed,
      ],
      revertOnUpdate: true,
    },
  );

  return (
    <div
      className={`${styles.rootFrame} ${preview ? styles.previewRootFrame : ""}`}
    >
      <div
        ref={rootRef}
        className={styles.root}
        data-preview={preview || undefined}
        data-hydrated={hydrated || undefined}
        data-client-ready={clientReady || undefined}
        data-locked={locked || undefined}
        data-locked-prompt-visible={locked || undefined}
        data-opened={opened || undefined}
        data-resetting={resetting || undefined}
        data-revealed={revealed ? "true" : "false"}
        data-opening={opening || undefined}
        data-reduced-motion={reduceMotion || undefined}
        role={locked ? "main" : undefined}
        aria-labelledby={locked ? "locked-letter-title" : undefined}
      >
        {!locked && !preview && opened ? (
          <a className={styles.skipLink} href="#letter-content">
            Skip to thank you note
          </a>
        ) : null}

        <div
          className={styles.pocketOverlay}
          data-pocket-overlay
          role={locked ? undefined : preview ? "region" : "main"}
          aria-label={locked ? undefined : "Unseal your thank you note"}
        >
          {locked ? (
            <div className={styles.lockedOpeningScene}>
              <div className={styles.passwordPrompt} data-password-prompt>
                {props.openingContent}
              </div>
            </div>
          ) : (
            <SealedPocketCover
              recipientName={stageRecipient}
              letterTitle={model?.title?.trim()}
              preview={preview}
              opening={opening}
              opened={opened}
              resetting={resetting}
              onOpen={openNote}
            />
          )}
        </div>

        {!locked && model
          ? (() => {
              const article = (
                <article id="letter-content" className={styles.keepsakeShell}>
                  {preview ? (
                    <h2
                      ref={readerHeadingRef}
                      className={styles.srOnlyHeading}
                      tabIndex={-1}
                    >
                      Thank You, {model.recipientName || "Someone Special"}
                    </h2>
                  ) : (
                    <h1
                      ref={readerHeadingRef}
                      className={styles.srOnlyHeading}
                      tabIndex={-1}
                    >
                      Thank You, {model.recipientName || "Someone Special"}
                    </h1>
                  )}

                  <PressedNoteFirstSection
                    letterTitle={letterTitle}
                    recipientName={model.recipientName}
                    onTuckNoteBack={tuckNoteBack}
                    heroActions={
                      audioUrl ||
                      audioLink ||
                      preview ||
                      showAudioPlayerWhenEmpty ? (
                        <SecretLetterAudioPlayer
                          src={audioUrl}
                          youtubeVideoId={audioLink?.videoId}
                          metadataUrl={audioMetadataUrl}
                          title={
                            audioLink?.displayTitle ??
                            audioTitle ??
                            "Gratitude soundtrack"
                          }
                          durationSeconds={audioLink?.durationSeconds}
                          durationMilliseconds={audioDurationMilliseconds}
                          active={hydrated && opened && revealed && !locked}
                          compact
                          tone="sage"
                          toneClassName={getAudioPlayerToneClassName("sage")}
                          formatLabel={audioLink ? "YouTube" : "Audio"}
                        />
                      ) : null
                    }
                  />

                  <section
                    className={styles.notesSection}
                    data-pn-notes
                    aria-label="Gratitude highlights"
                  >
                    <div className={styles.sectionHeaderRow}>
                      <div>
                        <p className={styles.sectionEyebrow}>
                          Three Notes of Gratitude
                        </p>
                        <h2 className={styles.sectionHeading}>
                          Reasons this means so much
                        </h2>
                      </div>
                      <p className={styles.sectionSubhint}>
                        Select a note to keep it highlighted on this page
                      </p>
                    </div>

                    <div className={styles.notesGrid}>
                      {gratitudeHighlights.map((note, index) => {
                        const isSelected = activeNoteIndex === index;
                        return (
                          <button
                            key={note.number}
                            type="button"
                            className={styles.noteCardButton}
                            aria-pressed={isSelected}
                            onClick={() => setActiveNoteIndex(index)}
                          >
                            <div className={styles.noteCardTop}>
                              <span className={styles.noteNumber}>
                                {note.number}
                              </span>
                              <span className={styles.noteTag}>
                                {isSelected ? (
                                  <>
                                    <BotanicalMarkIcon />
                                    <span>Kept</span>
                                  </>
                                ) : (
                                  note.tag
                                )}
                              </span>
                            </div>
                            <h3 className={styles.noteTitle}>{note.title}</h3>
                            <p className={styles.noteDetail}>{note.detail}</p>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {memoryCards.length > 0 ? (
                    <PressedNoteMemoryGallery
                      memories={memoryCards}
                      failedImageIds={failedImageIds}
                      onImageError={(imageId) =>
                        setFailedImageIds((current) =>
                          new Set(current).add(imageId),
                        )
                      }
                    />
                  ) : null}

                  <PressedNoteLetterSheet
                    message={model.mainMessage}
                    recipientName={model.recipientName}
                    creatorName={model.creatorName}
                    hydrated={hydrated}
                  />

                  {afterQuestion ? (
                    <div className={styles.reportSlot}>{afterQuestion}</div>
                  ) : null}
                  {preview ? <PreviewFooter /> : null}
                </article>
              );

              return preview ? (
                <div
                  className={styles.mainContent}
                  data-letter-content-wrapper
                  role="region"
                  aria-label="Pressed Note keepsake preview"
                >
                  {article}
                </div>
              ) : (
                <main
                  className={styles.mainContent}
                  data-letter-content-wrapper
                >
                  {article}
                </main>
              );
            })()
          : null}
      </div>
    </div>
  );
}
