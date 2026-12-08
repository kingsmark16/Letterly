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
import { ClaspedFolioCover } from "./clasped-folio-cover";
import { GoldenTributeFirstSection } from "./first-section";
import styles from "./renderer.module.css";
import { useGoldenTributeOpening } from "./use-golden-tribute-opening";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export type GoldenTributeRendererProps =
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

type GoldenTributeMemoryItem = {
  id: string;
  src: string;
  caption: string;
};

const appreciationPillars = [
  {
    number: "PILLAR 1",
    tag: "Character",
    title: "Who you are when nobody is watching",
    detail:
      "The steady integrity, patience, and sincerity you carry into every room without ever asking for credit.",
  },
  {
    number: "PILLAR 2",
    tag: "Impact",
    title: "The difference your presence makes",
    detail:
      "How people around you stand taller, breathe easier, and feel genuinely heard because you are there.",
  },
  {
    number: "PILLAR 3",
    tag: "Admiration",
    title: "Why you mean so much to us",
    detail:
      "A lasting marker so you never forget how deeply your warmth, wisdom, and care are valued.",
  },
] as const;

function BookmarkMarkIcon(): React.JSX.Element {
  return (
    <svg
      className={styles.inlineBookmarkIcon}
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3.5 2H10.5V12L7 9.4L3.5 12V2Z" fill="currentColor" />
    </svg>
  );
}

function GoldenBookmarkButtonIcon(): React.JSX.Element {
  return (
    <svg
      className={styles.sealIcon}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M5.5 3.5H14.5V16.8L10 13.5L5.5 16.8V3.5Z"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
      <path
        d="M8.2 7.2H11.8"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function GoldenTributeMemoryGallery({
  memories,
  failedImageIds,
  onImageError,
}: {
  memories: GoldenTributeMemoryItem[];
  failedImageIds: Set<string>;
  onImageError: (imageId: string) => void;
}): React.JSX.Element {
  return (
    <section
      className={styles.memorySection}
      data-letter-memory-gallery
      aria-label="Appreciation memory gallery"
    >
      <div className={styles.sectionHeaderRow}>
        <div>
          <p className={styles.sectionEyebrow}>
            Archival Bookplates · Shared Moments
          </p>
          <h2 className={styles.sectionHeading}>
            Moments that show who you are
          </h2>
        </div>
        <p className={styles.sectionSubhint}>
          {memories.length} {memories.length === 1 ? "frame" : "frames"} bound
          in this folio
        </p>
      </div>

      <ul className={styles.memoryGrid} aria-label="Appreciation memories">
        {memories.map((memory, index) => {
          const hasFailed = failedImageIds.has(memory.id);
          return (
            <li key={memory.id} className={styles.memoryCard} data-memory-card>
              <div className={styles.memoryMeta}>
                <span>FRAME {index + 1}</span>
                <span>GILDED ARCHIVE</span>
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

function GoldenTributeLetterSheet({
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
  const [bookmarked, setBookmarked] = useState(false);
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
    return split.length > 0
      ? split
      : [activeText.trim() || "You mean the world to us."];
  }, [activeText]);

  const cleanRecipient = recipientName?.trim() || "Someone Special";
  const cleanCreator = creatorName?.trim() || "With admiration";

  const { contextSafe } = useGSAP({ scope: sheetRef });

  const handleToggleBookmark = contextSafe((): void => {
    setBookmarked((prev) => !prev);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const button = sheetRef.current?.querySelector<HTMLElement>(
      "[data-gt-bookmark-btn]",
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
      data-gt-letter-sheet
      aria-label="Appreciation letter"
    >
      <div className={styles.letterPaper} data-message-reader>
        <div className={styles.paperInnerBorder} aria-hidden="true" />

        <div className={styles.paperHeaderRow}>
          <div>
            <p className={styles.paperKicker}>The Appreciation Tribute</p>
            <h2 className={styles.paperHeading}>
              Dedicated with lasting admiration
            </h2>
          </div>
          <span className={styles.paperBadge}>Warm Parchment</span>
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
            aria-label="Appreciation letter pages"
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
              With deep appreciation,
            </span>
            <span className={styles.paperSignoffName}>{cleanCreator}</span>
          </div>

          <button
            type="button"
            className={styles.amberBookmarkButton}
            data-gt-bookmark-btn
            aria-pressed={bookmarked}
            onClick={handleToggleBookmark}
          >
            <GoldenBookmarkButtonIcon />
            <span>
              {bookmarked ? "Bookmarked in gold" : "Place a golden bookmark"}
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
      <p>Sample preview of the Golden Tribute design on Letterly.</p>
      <Link className={styles.previewFooterLink} href="/templates">
        Explore more designs
      </Link>
    </footer>
  );
}

export function GoldenTributeRenderer(
  props: GoldenTributeRendererProps,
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
  const [activePillarIndex, setActivePillarIndex] = useState(0);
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
  const { opened, opening, resetting, revealed, openFolio, closeFolio } =
    useGoldenTributeOpening({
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
  const letterTitle = model?.title?.trim() || "How much you truly mean to us";

  const memoryCards = useMemo<GoldenTributeMemoryItem[]>(() => {
    if (!model?.images || model.images.length === 0) return [];
    return model.images.map((image, index) => ({
      id: image.imageId,
      src: image.mediaUrl,
      caption: image.caption?.trim() || `Appreciation memory ${index + 1}`,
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
            "[data-gt-pillars], [data-letter-memory-gallery], [data-gt-letter-sheet]",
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
            Skip to appreciation tribute
          </a>
        ) : null}

        <div
          className={styles.folioOverlay}
          data-folio-overlay
          role={locked ? undefined : preview ? "region" : "main"}
          aria-label={locked ? undefined : "Open your appreciation folio"}
        >
          {locked ? (
            <div className={styles.lockedOpeningScene}>
              <div className={styles.passwordPrompt} data-password-prompt>
                {props.openingContent}
              </div>
            </div>
          ) : (
            <ClaspedFolioCover
              recipientName={stageRecipient}
              letterTitle={model?.title?.trim()}
              preview={preview}
              opening={opening}
              opened={opened}
              resetting={resetting}
              onOpen={openFolio}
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
                      Appreciation for{" "}
                      {model.recipientName || "Someone Special"}
                    </h2>
                  ) : (
                    <h1
                      ref={readerHeadingRef}
                      className={styles.srOnlyHeading}
                      tabIndex={-1}
                    >
                      Appreciation for{" "}
                      {model.recipientName || "Someone Special"}
                    </h1>
                  )}

                  <GoldenTributeFirstSection
                    letterTitle={letterTitle}
                    recipientName={model.recipientName}
                    onCloseFolio={closeFolio}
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
                            "Appreciation soundtrack"
                          }
                          durationSeconds={audioLink?.durationSeconds}
                          durationMilliseconds={audioDurationMilliseconds}
                          active={hydrated && opened && revealed && !locked}
                          compact
                          tone="amber"
                          toneClassName={getAudioPlayerToneClassName("amber")}
                          formatLabel={audioLink ? "YouTube" : "Audio"}
                        />
                      ) : null
                    }
                  />

                  <section
                    className={styles.pillarsSection}
                    data-gt-pillars
                    aria-label="Appreciation pillars"
                  >
                    <div className={styles.sectionHeaderRow}>
                      <div>
                        <p className={styles.sectionEyebrow}>
                          Three Pillars of Appreciation
                        </p>
                        <h2 className={styles.sectionHeading}>
                          What makes you irreplaceable
                        </h2>
                      </div>
                      <p className={styles.sectionSubhint}>
                        Select a pillar to keep it bookmarked on this page
                      </p>
                    </div>

                    <div className={styles.pillarsGrid}>
                      {appreciationPillars.map((pillar, index) => {
                        const isSelected = activePillarIndex === index;
                        return (
                          <button
                            key={pillar.number}
                            type="button"
                            className={styles.pillarCardButton}
                            aria-pressed={isSelected}
                            onClick={() => setActivePillarIndex(index)}
                          >
                            <div className={styles.pillarCardTop}>
                              <span className={styles.pillarNumber}>
                                {pillar.number}
                              </span>
                              <span className={styles.pillarTag}>
                                {isSelected ? (
                                  <>
                                    <BookmarkMarkIcon />
                                    <span>Bookmarked</span>
                                  </>
                                ) : (
                                  pillar.tag
                                )}
                              </span>
                            </div>
                            <h3 className={styles.pillarTitle}>
                              {pillar.title}
                            </h3>
                            <p className={styles.pillarDetail}>
                              {pillar.detail}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {memoryCards.length > 0 ? (
                    <GoldenTributeMemoryGallery
                      memories={memoryCards}
                      failedImageIds={failedImageIds}
                      onImageError={(imageId) =>
                        setFailedImageIds((current) =>
                          new Set(current).add(imageId),
                        )
                      }
                    />
                  ) : null}

                  <GoldenTributeLetterSheet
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
                  aria-label="Golden Tribute keepsake preview"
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
