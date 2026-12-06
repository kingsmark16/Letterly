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
import { CalendarCoverLeaf } from "./calendar-cover-leaf";
import { MonthByMonthFirstSection } from "./first-section";
import styles from "./renderer.module.css";
import { useMonthByMonthOpening } from "./use-month-by-month-opening";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export type MonthByMonthRendererProps =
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

type MonthByMonthMemoryItem = {
  id: string;
  src: string;
  caption: string;
};

const monthlyMoments = [
  {
    number: "MOMENT 1",
    tag: "Small Ritual",
    title: "Favorite everyday habit",
    detail:
      "The quiet check-ins, shared errands, and unhurried mornings that turn each week into ours.",
  },
  {
    number: "MOMENT 2",
    tag: "Highlight",
    title: "Best memory this month",
    detail:
      "The laugh we could not stop repeating and the hour we wished would stay paused a little longer.",
  },
  {
    number: "MOMENT 3",
    tag: "Next Page",
    title: "What comes next together",
    detail:
      "New plans pinned to the calendar, fresh songs queued up, and another month side by side.",
  },
] as const;

function EucalyptusSparkIcon(): React.JSX.Element {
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

function EucalyptusSealIcon(): React.JSX.Element {
  return (
    <svg
      className={styles.sealIcon}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect
        x="4"
        y="5.5"
        width="12"
        height="10.5"
        rx="2.2"
        stroke="currentColor"
        strokeWidth="1.45"
      />
      <path
        d="M7.25 3.75V6.5M12.75 3.75V6.5M4.5 9H15.5"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M8.4 13.4C9.2 12.1 10.3 11.3 11.9 10.9"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MonthByMonthMemoryGallery({
  memories,
  failedImageIds,
  onImageError,
}: {
  memories: MonthByMonthMemoryItem[];
  failedImageIds: Set<string>;
  onImageError: (imageId: string) => void;
}): React.JSX.Element {
  return (
    <section
      className={styles.memorySection}
      data-letter-memory-gallery
      aria-label="Monthsary memory gallery"
    >
      <div className={styles.sectionHeaderRow}>
        <div>
          <p className={styles.sectionEyebrow}>
            Botanical Contact Sheet · Saved Frames
          </p>
          <h2 className={styles.sectionHeading}>Snapshots from this month</h2>
        </div>
        <p className={styles.sectionSubhint}>
          {memories.length} {memories.length === 1 ? "frame" : "frames"} kept in
          this edition
        </p>
      </div>

      <ul className={styles.memoryGrid} aria-label="Monthsary memories">
        {memories.map((memory, index) => {
          const hasFailed = failedImageIds.has(memory.id);
          return (
            <li key={memory.id} className={styles.memoryCard} data-memory-card>
              <div className={styles.memoryMeta}>
                <span>FRAME {index + 1}</span>
                <span>MONTHLY ARCHIVE</span>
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

function MonthByMonthLetterSheet({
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
  const [marked, setMarked] = useState(false);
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
    return split.length > 0 ? split : [activeText.trim() || "Happy Monthsary!"];
  }, [activeText]);

  const cleanRecipient = recipientName?.trim() || "Someone Special";
  const cleanCreator = creatorName?.trim() || "Always yours";

  const { contextSafe } = useGSAP({ scope: sheetRef });

  const handleToggleMark = contextSafe((): void => {
    setMarked((prev) => !prev);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const button = sheetRef.current?.querySelector<HTMLElement>(
      "[data-mbm-seal-btn]",
    );
    if (button) {
      gsap.fromTo(
        button,
        { scale: 0.92 },
        {
          scale: 1,
          duration: 0.36,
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
      data-mbm-letter-sheet
      aria-label="Monthsary letter"
    >
      <div className={styles.letterPaper} data-message-reader>
        <div className={styles.paperInnerBorder} aria-hidden="true" />

        <div className={styles.paperHeaderRow}>
          <div>
            <p className={styles.paperKicker}>The Monthly Note</p>
            <h2 className={styles.paperHeading}>
              Written for another month together
            </h2>
          </div>
          <span className={styles.paperBadge}>Porcelain Leaf</span>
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
            aria-label="Monthsary letter pages"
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
              Here for every month ahead,
            </span>
            <span className={styles.paperSignoffName}>{cleanCreator}</span>
          </div>

          <button
            type="button"
            className={styles.eucalyptusSealButton}
            data-mbm-seal-btn
            aria-pressed={marked}
            onClick={handleToggleMark}
          >
            <EucalyptusSealIcon />
            <span>{marked ? "Month bookmarked" : "Bookmark this month"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

function PreviewFooter(): React.JSX.Element {
  return (
    <footer className={styles.previewFooter}>
      <p>Sample preview of the Month by Month design on Letterly.</p>
      <Link className={styles.previewFooterLink} href="/templates">
        Explore more designs
      </Link>
    </footer>
  );
}

export function MonthByMonthRenderer(
  props: MonthByMonthRendererProps,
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
  const [activeMomentIndex, setActiveMomentIndex] = useState(0);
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
  const {
    opened,
    opening,
    resetting,
    revealed,
    turnCalendarPage,
    turnBackCalendar,
  } = useMonthByMonthOpening({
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
  const letterTitle = model?.title?.trim() || "Another month side by side";

  const memoryCards = useMemo<MonthByMonthMemoryItem[]>(() => {
    if (!model?.images || model.images.length === 0) return [];
    return model.images.map((image, index) => ({
      id: image.imageId,
      src: image.mediaUrl,
      caption: image.caption?.trim() || `Monthsary memory ${index + 1}`,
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
            "[data-mbm-moments], [data-letter-memory-gallery], [data-mbm-letter-sheet]",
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
            Skip to monthsary letter
          </a>
        ) : null}

        <div
          className={styles.calendarOverlay}
          data-calendar-overlay
          role={locked ? undefined : preview ? "region" : "main"}
          aria-label={locked ? undefined : "Turn the monthsary calendar page"}
        >
          {locked ? (
            <div className={styles.lockedOpeningScene}>
              <div className={styles.passwordPrompt} data-password-prompt>
                {props.openingContent}
              </div>
            </div>
          ) : (
            <CalendarCoverLeaf
              recipientName={stageRecipient}
              letterTitle={model?.title?.trim()}
              preview={preview}
              opening={opening}
              opened={opened}
              resetting={resetting}
              onTurnPage={turnCalendarPage}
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
                      Happy Monthsary,{" "}
                      {model.recipientName || "Someone Special"}
                    </h2>
                  ) : (
                    <h1
                      ref={readerHeadingRef}
                      className={styles.srOnlyHeading}
                      tabIndex={-1}
                    >
                      Happy Monthsary,{" "}
                      {model.recipientName || "Someone Special"}
                    </h1>
                  )}

                  <MonthByMonthFirstSection
                    letterTitle={letterTitle}
                    recipientName={model.recipientName}
                    onTurnBackCalendar={turnBackCalendar}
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
                            "Monthsary soundtrack"
                          }
                          durationSeconds={audioLink?.durationSeconds}
                          durationMilliseconds={audioDurationMilliseconds}
                          active={hydrated && opened && revealed && !locked}
                          compact
                          tone="eucalyptus"
                          toneClassName={getAudioPlayerToneClassName(
                            "eucalyptus",
                          )}
                          formatLabel={audioLink ? "YouTube" : "Audio"}
                        />
                      ) : null
                    }
                  />

                  <section
                    className={styles.momentsSection}
                    data-mbm-moments
                    aria-label="Monthly reflection moments"
                  >
                    <div className={styles.sectionHeaderRow}>
                      <div>
                        <p className={styles.sectionEyebrow}>
                          Three Monthly Reflections
                        </p>
                        <h2 className={styles.sectionHeading}>
                          What made this month ours
                        </h2>
                      </div>
                      <p className={styles.sectionSubhint}>
                        Select a moment to keep it highlighted on this page
                      </p>
                    </div>

                    <div className={styles.momentsGrid}>
                      {monthlyMoments.map((moment, index) => {
                        const isSelected = activeMomentIndex === index;
                        return (
                          <button
                            key={moment.number}
                            type="button"
                            className={styles.momentCardButton}
                            aria-pressed={isSelected}
                            onClick={() => setActiveMomentIndex(index)}
                          >
                            <div className={styles.momentCardTop}>
                              <span className={styles.momentNumber}>
                                {moment.number}
                              </span>
                              <span className={styles.momentTag}>
                                {isSelected ? (
                                  <>
                                    <EucalyptusSparkIcon />
                                    <span>Pinned</span>
                                  </>
                                ) : (
                                  moment.tag
                                )}
                              </span>
                            </div>
                            <h3 className={styles.momentTitle}>
                              {moment.title}
                            </h3>
                            <p className={styles.momentDetail}>
                              {moment.detail}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {memoryCards.length > 0 ? (
                    <MonthByMonthMemoryGallery
                      memories={memoryCards}
                      failedImageIds={failedImageIds}
                      onImageError={(imageId) =>
                        setFailedImageIds((current) =>
                          new Set(current).add(imageId),
                        )
                      }
                    />
                  ) : null}

                  <MonthByMonthLetterSheet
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
                  aria-label="Month by Month keepsake preview"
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
