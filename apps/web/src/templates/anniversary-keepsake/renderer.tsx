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
import { AnniversaryKeepsakeFirstSection } from "./first-section";
import { RibbonKeepsakeCover } from "./ribbon-keepsake-cover";
import styles from "./renderer.module.css";
import { useAnniversaryKeepsakeOpening } from "./use-anniversary-keepsake-opening";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

export type AnniversaryKeepsakeRendererProps =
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

type AnniversaryMemoryItem = {
  id: string;
  src: string;
  caption: string;
};

const storyChapters = [
  {
    number: "CHAPTER 1",
    tag: "Beginning",
    title: "Where it all began",
    detail:
      "The quiet moments and first conversations that turned chance into home.",
  },
  {
    number: "CHAPTER 2",
    tag: "Present",
    title: "Every day side by side",
    detail:
      "The laughter, patience, and small rituals that make ordinary days luminous.",
  },
  {
    number: "CHAPTER 3",
    tag: "Horizon",
    title: "All the years still ahead",
    detail:
      "Every milestone, late-night drive, and unwritten page waiting for us next.",
  },
] as const;

function SilverStarIcon(): React.JSX.Element {
  return (
    <svg
      className={styles.inlineStarIcon}
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M7 1L8.35 5.65L13 7L8.35 8.35L7 13L5.65 8.35L1 7L5.65 5.65L7 1Z"
        fill="currentColor"
      />
    </svg>
  );
}

function SilverSealIcon(): React.JSX.Element {
  return (
    <svg
      className={styles.sealIcon}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle
        cx="8.2"
        cy="10"
        r="4.2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="11.8"
        cy="10"
        r="4.2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function AnniversaryMemoryGallery({
  memories,
  failedImageIds,
  onImageError,
}: {
  memories: AnniversaryMemoryItem[];
  failedImageIds: Set<string>;
  onImageError: (imageId: string) => void;
}): React.JSX.Element {
  return (
    <section
      className={styles.memorySection}
      data-letter-memory-gallery
      aria-label="Anniversary memory gallery"
    >
      <div className={styles.sectionHeaderRow}>
        <div>
          <p className={styles.sectionEyebrow}>
            Silver Contact Sheet · Saved Moments
          </p>
          <h2 className={styles.sectionHeading}>Photographs kept in time</h2>
        </div>
        <p className={styles.sectionSubhint}>
          {memories.length} {memories.length === 1 ? "frame" : "frames"} in this
          keepsake
        </p>
      </div>

      <ul className={styles.memoryGrid} aria-label="Anniversary memories">
        {memories.map((memory, index) => {
          const hasFailed = failedImageIds.has(memory.id);
          return (
            <li key={memory.id} className={styles.memoryCard} data-memory-card>
              <div className={styles.memoryMeta}>
                <span>FRAME {index + 1}</span>
                <span>SILVER ARCHIVE</span>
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

function AnniversaryLetterSheet({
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
  const [sealed, setSealed] = useState(false);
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
      : [activeText.trim() || "Happy Anniversary!"];
  }, [activeText]);

  const cleanRecipient = recipientName?.trim() || "Someone Special";
  const cleanCreator = creatorName?.trim() || "Always yours";

  const { contextSafe } = useGSAP({ scope: sheetRef });

  const handleToggleSeal = contextSafe((): void => {
    setSealed((prev) => !prev);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const button =
      sheetRef.current?.querySelector<HTMLElement>("[data-ak-seal-btn]");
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
      data-ak-letter-sheet
      aria-label="Anniversary letter"
    >
      <div className={styles.letterPaper} data-message-reader>
        <div className={styles.paperInnerBorder} aria-hidden="true" />

        <div className={styles.paperHeaderRow}>
          <div>
            <p className={styles.paperKicker}>The Keepsake Letter</p>
            <h2 className={styles.paperHeading}>Written for our milestone</h2>
          </div>
          <span className={styles.paperBadge}>Pearl Linen</span>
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
            aria-label="Anniversary letter pages"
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
            <span className={styles.paperSignoffLabel}>With all my heart,</span>
            <span className={styles.paperSignoffName}>{cleanCreator}</span>
          </div>

          <button
            type="button"
            className={styles.silverSealButton}
            data-ak-seal-btn
            aria-pressed={sealed}
            onClick={handleToggleSeal}
          >
            <SilverSealIcon />
            <span>{sealed ? "Kept in silver" : "Seal this memory"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}

function PreviewFooter(): React.JSX.Element {
  return (
    <footer className={styles.previewFooter}>
      <p>Sample preview of the Anniversary Keepsake design on Letterly.</p>
      <Link className={styles.previewFooterLink} href="/templates">
        Explore more designs
      </Link>
    </footer>
  );
}

export function AnniversaryKeepsakeRenderer(
  props: AnniversaryKeepsakeRendererProps,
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
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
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
  const { opened, opening, retying, revealed, untieRibbon, retieRibbon } =
    useAnniversaryKeepsakeOpening({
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
  const letterTitle = model?.title?.trim() || "Every chapter written with you";

  const memoryCards = useMemo<AnniversaryMemoryItem[]>(() => {
    if (!model?.images || model.images.length === 0) return [];
    return model.images.map((image, index) => ({
      id: image.imageId,
      src: image.mediaUrl,
      caption: image.caption?.trim() || `Anniversary memory ${index + 1}`,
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
        const sections = Array.from(
          rootRef.current?.querySelectorAll<HTMLElement>(
            "[data-ak-chapters], [data-letter-memory-gallery], [data-ak-letter-sheet]",
          ) ?? [],
        );

        sections.forEach((section) => {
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
        data-retying={retying || undefined}
        data-revealed={revealed ? "true" : "false"}
        data-opening={opening || undefined}
        data-reduced-motion={reduceMotion || undefined}
        role={locked ? "main" : undefined}
        aria-labelledby={locked ? "locked-letter-title" : undefined}
      >
        {!locked ? (
          <a className={styles.skipLink} href="#letter-content">
            Skip to anniversary letter
          </a>
        ) : null}

        <div
          className={styles.ribbonOverlay}
          data-ribbon-overlay
          role={locked ? undefined : preview ? "region" : "main"}
          aria-label={locked ? undefined : "Untie the anniversary ribbon"}
        >
          {locked ? (
            <div className={styles.lockedOpeningScene}>
              <div className={styles.passwordPrompt} data-password-prompt>
                {props.openingContent}
              </div>
            </div>
          ) : (
            <RibbonKeepsakeCover
              recipientName={stageRecipient}
              letterTitle={model?.title?.trim()}
              preview={preview}
              opening={opening}
              opened={opened}
              retying={retying}
              onUntie={untieRibbon}
            />
          )}
        </div>

        {!locked && model ? (
          <main className={styles.mainContent} data-letter-content-wrapper>
            <article id="letter-content" className={styles.keepsakeShell}>
              <h1
                ref={readerHeadingRef}
                className={styles.srOnlyHeading}
                tabIndex={-1}
              >
                Happy Anniversary, {model.recipientName || "Someone Special"}
              </h1>

              <AnniversaryKeepsakeFirstSection
                letterTitle={letterTitle}
                recipientName={model.recipientName}
                onRetieRibbon={retieRibbon}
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
                        "Anniversary soundtrack"
                      }
                      durationSeconds={audioLink?.durationSeconds}
                      durationMilliseconds={audioDurationMilliseconds}
                      active={hydrated && opened && revealed && !locked}
                      compact
                      tone="moonlit"
                      toneClassName={getAudioPlayerToneClassName("moonlit")}
                      formatLabel={audioLink ? "YouTube" : "Audio"}
                    />
                  ) : null
                }
              />

              <section
                className={styles.chaptersSection}
                data-ak-chapters
                aria-label="Anniversary chapters"
              >
                <div className={styles.sectionHeaderRow}>
                  <div>
                    <p className={styles.sectionEyebrow}>
                      Three Chapters of Us
                    </p>
                    <h2 className={styles.sectionHeading}>
                      Milestones held in moonlight
                    </h2>
                  </div>
                  <p className={styles.sectionSubhint}>
                    Select a chapter to highlight its keepsake note
                  </p>
                </div>

                <div className={styles.chaptersGrid}>
                  {storyChapters.map((chapter, index) => {
                    const isSelected = activeChapterIndex === index;
                    return (
                      <button
                        key={chapter.number}
                        type="button"
                        className={styles.chapterCardButton}
                        aria-pressed={isSelected}
                        onClick={() => setActiveChapterIndex(index)}
                      >
                        <div className={styles.chapterCardTop}>
                          <span className={styles.chapterNumber}>
                            {chapter.number}
                          </span>
                          <span className={styles.chapterTag}>
                            {isSelected ? (
                              <>
                                <SilverStarIcon />
                                <span>Illuminated</span>
                              </>
                            ) : (
                              chapter.tag
                            )}
                          </span>
                        </div>
                        <h3 className={styles.chapterTitle}>{chapter.title}</h3>
                        <p className={styles.chapterDetail}>{chapter.detail}</p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {memoryCards.length > 0 ? (
                <AnniversaryMemoryGallery
                  memories={memoryCards}
                  failedImageIds={failedImageIds}
                  onImageError={(imageId) =>
                    setFailedImageIds((current) =>
                      new Set(current).add(imageId),
                    )
                  }
                />
              ) : null}

              <AnniversaryLetterSheet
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
          </main>
        ) : null}
      </div>
    </div>
  );
}
