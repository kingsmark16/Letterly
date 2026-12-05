import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import type { RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

type AnniversaryKeepsakeOpeningOptions = {
  rootRef: RefObject<HTMLDivElement | null>;
  readerHeadingRef: RefObject<HTMLHeadingElement | null>;
  initialOpened: boolean;
  locked: boolean;
  hydrated: boolean;
  clientReady: boolean;
  reduceMotion: boolean;
  preview?: boolean;
};

export function useAnniversaryKeepsakeOpening({
  rootRef,
  readerHeadingRef,
  initialOpened,
  locked,
  hydrated,
  clientReady,
  reduceMotion,
  preview = false,
}: AnniversaryKeepsakeOpeningOptions) {
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const [opened, setOpened] = useState(initialOpened);
  const [opening, setOpening] = useState(false);
  const [retying, setRetying] = useState(false);
  const [revealed, setRevealed] = useState(initialOpened);

  useIsomorphicLayoutEffect(() => {
    if (clientReady && opened && reduceMotion) {
      setRevealed(true);
    }
  }, [clientReady, opened, reduceMotion]);

  useGSAP(
    (_context, contextSafe) => {
      if (timelineRef.current) {
        timelineRef.current.kill();
        timelineRef.current = null;
      }
      setOpening(false);
      if (locked || !hydrated || reduceMotion) return;

      if (opened && !retying) {
        if (initialOpened) {
          setRevealed(true);
          return;
        }

        const content = rootRef.current?.querySelector<HTMLElement>(
          "[data-letter-content-wrapper]",
        );
        const header =
          rootRef.current?.querySelector<HTMLElement>("[data-ak-header]");
        const heroEditorial = rootRef.current?.querySelector<HTMLElement>(
          "[data-ak-hero-editorial]",
        );
        const heroMedallion = rootRef.current?.querySelector<HTMLElement>(
          "[data-ak-hero-medallion]",
        );

        const reveal = gsap.timeline({
          defaults: { ease: "power3.out" },
          onComplete: contextSafe
            ? contextSafe(() => setRevealed(true))
            : undefined,
        });

        if (content) {
          reveal.fromTo(
            content,
            { opacity: 0.01, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.58,
              ease: "power2.out",
              clearProps: "transform",
            },
          );
        }
        if (header) {
          reveal.fromTo(
            header,
            { opacity: 0.01, y: -12 },
            {
              opacity: 1,
              y: 0,
              duration: 0.42,
              ease: "power2.out",
              clearProps: "transform",
            },
            "<0.06",
          );
        }
        if (heroEditorial) {
          reveal.fromTo(
            heroEditorial,
            { opacity: 0.01, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.52,
              ease: "power2.out",
              clearProps: "transform",
            },
            "<0.08",
          );
        }
        if (heroMedallion) {
          reveal.fromTo(
            heroMedallion,
            { opacity: 0.01, scale: 0.94, y: 14 },
            {
              opacity: 1,
              scale: 1,
              y: 0,
              duration: 0.54,
              ease: "power2.out",
              clearProps: "transform",
            },
            "<0.08",
          );
        }
        return;
      }

      const clasp = rootRef.current?.querySelector<HTMLElement>(
        "[data-ribbon-clasp]",
      );
      const halo =
        rootRef.current?.querySelector<HTMLElement>("[data-ribbon-halo]");
      const idle = gsap.timeline({ repeat: -1, yoyo: true });

      if (clasp) {
        idle.to(
          clasp,
          {
            scale: 1.035,
            duration: 2.2,
            ease: "sine.inOut",
          },
          0,
        );
      }
      if (halo) {
        idle.to(
          halo,
          {
            opacity: 0.92,
            scale: 1.08,
            duration: 2.4,
            ease: "sine.inOut",
          },
          0,
        );
      }

      return () => {
        idle.kill();
      };
    },
    {
      scope: rootRef,
      dependencies: [
        hydrated,
        initialOpened,
        locked,
        opened,
        retying,
        reduceMotion,
      ],
      revertOnUpdate: true,
    },
  );

  useGSAP(
    (_context, contextSafe) => {
      if (!locked || !hydrated) return;

      const passwordPrompt = rootRef.current?.querySelector<HTMLElement>(
        "[data-password-prompt]",
      );
      if (!passwordPrompt) return;

      const focusPassword = contextSafe
        ? contextSafe(() =>
            passwordPrompt
              .querySelector<HTMLInputElement>("[data-password-input]")
              ?.focus({ preventScroll: true }),
          )
        : () => undefined;

      focusPassword();
    },
    {
      scope: rootRef,
      dependencies: [hydrated, locked],
      revertOnUpdate: true,
    },
  );

  const { contextSafe } = useGSAP({ scope: rootRef });

  const focusLetterHeading = (): void => {
    window.requestAnimationFrame(() => {
      if (!preview) {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
      readerHeadingRef.current?.focus({ preventScroll: preview });
    });
  };

  const untieRibbon = contextSafe((): void => {
    if (locked || opening || (opened && !retying)) return;

    timelineRef.current?.kill();
    timelineRef.current = null;

    if (!hydrated || reduceMotion) {
      setRetying(false);
      setOpening(false);
      setOpened(true);
      setRevealed(true);
      focusLetterHeading();
      return;
    }

    setOpening(true);
    setRetying(false);

    const overlay = rootRef.current?.querySelector<HTMLElement>(
      "[data-ribbon-overlay]",
    );
    const coverCard = rootRef.current?.querySelector<HTMLElement>(
      "[data-keepsake-cover]",
    );
    const bowLeft = rootRef.current?.querySelector<HTMLElement>(
      "[data-ribbon-bow-left]",
    );
    const bowRight = rootRef.current?.querySelector<HTMLElement>(
      "[data-ribbon-bow-right]",
    );
    const clasp = rootRef.current?.querySelector<HTMLElement>(
      "[data-ribbon-clasp]",
    );
    const bandH = rootRef.current?.querySelector<HTMLElement>(
      "[data-ribbon-band-h]",
    );
    const bandV = rootRef.current?.querySelector<HTMLElement>(
      "[data-ribbon-band-v]",
    );
    const sheen = rootRef.current?.querySelector<HTMLElement>(
      "[data-keepsake-sheen]",
    );

    const tl = gsap.timeline({
      onComplete: () => {
        timelineRef.current = null;
        setOpening(false);
        setOpened(true);
        setRevealed(false);
        focusLetterHeading();
      },
    });
    timelineRef.current = tl;

    if (clasp) {
      tl.to(
        clasp,
        {
          scale: 1.18,
          rotation: 12,
          opacity: 0,
          duration: 0.32,
          ease: "power2.in",
        },
        0,
      );
    }

    if (bowLeft) {
      tl.to(
        bowLeft,
        {
          x: -44,
          y: -8,
          rotation: -16,
          opacity: 0,
          duration: 0.46,
          ease: "power2.out",
        },
        0.08,
      );
    }

    if (bowRight) {
      tl.to(
        bowRight,
        {
          x: 44,
          y: -8,
          rotation: 16,
          opacity: 0,
          duration: 0.46,
          ease: "power2.out",
        },
        0.08,
      );
    }

    if (bandH) {
      tl.to(
        bandH,
        {
          scaleX: 0,
          opacity: 0,
          duration: 0.44,
          ease: "power2.inOut",
        },
        0.16,
      );
    }

    if (bandV) {
      tl.to(
        bandV,
        {
          scaleY: 0,
          opacity: 0,
          duration: 0.44,
          ease: "power2.inOut",
        },
        0.18,
      );
    }

    if (sheen) {
      tl.fromTo(
        sheen,
        { xPercent: -120, opacity: 0 },
        {
          xPercent: 140,
          opacity: 0.85,
          duration: 0.55,
          ease: "power2.inOut",
        },
        0.24,
      );
    }

    if (coverCard) {
      tl.to(
        coverCard,
        {
          scale: 1.03,
          y: -14,
          opacity: 0,
          duration: 0.42,
          ease: "power2.inOut",
        },
        0.48,
      );
    }

    if (overlay) {
      tl.to(
        overlay,
        {
          opacity: 0,
          duration: 0.36,
          ease: "power2.inOut",
        },
        0.58,
      );
    }
  });

  const retieRibbon = contextSafe((): void => {
    if (locked || opening) return;

    timelineRef.current?.kill();
    timelineRef.current = null;

    setOpened(false);
    setRevealed(false);
    setRetying(true);

    window.requestAnimationFrame(() => {
      if (!preview) {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
      const resetTargets = rootRef.current?.querySelectorAll<HTMLElement>(
        "[data-ribbon-overlay], [data-keepsake-cover], [data-ribbon-bow-left], [data-ribbon-bow-right], [data-ribbon-clasp], [data-ribbon-band-h], [data-ribbon-band-v], [data-keepsake-sheen]",
      );
      if (resetTargets && resetTargets.length > 0) {
        gsap.set(resetTargets, { clearProps: "all" });
      }
      setRetying(false);
      rootRef.current
        ?.querySelector<HTMLButtonElement>("[data-ribbon-button]")
        ?.focus({ preventScroll: preview });
    });
  });

  useEffect(() => {
    return () => {
      timelineRef.current?.kill();
      timelineRef.current = null;
    };
  }, []);

  return {
    opened,
    opening,
    retying,
    revealed,
    untieRibbon,
    retieRibbon,
  };
}
