import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import type { RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

type MonthByMonthOpeningOptions = {
  rootRef: RefObject<HTMLDivElement | null>;
  readerHeadingRef: RefObject<HTMLHeadingElement | null>;
  initialOpened: boolean;
  locked: boolean;
  hydrated: boolean;
  clientReady: boolean;
  reduceMotion: boolean;
  preview?: boolean;
};

export function useMonthByMonthOpening({
  rootRef,
  readerHeadingRef,
  initialOpened,
  locked,
  hydrated,
  clientReady,
  reduceMotion,
  preview = false,
}: MonthByMonthOpeningOptions) {
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const [opened, setOpened] = useState(initialOpened);
  const [opening, setOpening] = useState(false);
  const [resetting, setResetting] = useState(false);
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

      if (opened && !resetting) {
        if (initialOpened) {
          setRevealed(true);
          return;
        }

        const content = rootRef.current?.querySelector<HTMLElement>(
          "[data-letter-content-wrapper]",
        );
        const header =
          rootRef.current?.querySelector<HTMLElement>("[data-mbm-header]");
        const heroEditorial = rootRef.current?.querySelector<HTMLElement>(
          "[data-mbm-hero-editorial]",
        );
        const heroMedallion = rootRef.current?.querySelector<HTMLElement>(
          "[data-mbm-hero-medallion]",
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
              duration: 0.56,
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
              duration: 0.4,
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
              duration: 0.5,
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
              duration: 0.52,
              ease: "power2.out",
              clearProps: "transform",
            },
            "<0.08",
          );
        }
        return;
      }

      const corner = rootRef.current?.querySelector<HTMLElement>(
        "[data-calendar-corner]",
      );
      const idle = gsap.timeline({ repeat: -1, yoyo: true });

      if (corner) {
        idle.to(
          corner,
          {
            scale: 1.07,
            duration: 2.1,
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
        resetting,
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

  const turnCalendarPage = contextSafe((): void => {
    if (locked || opening || (opened && !resetting)) return;

    timelineRef.current?.kill();
    timelineRef.current = null;

    if (!hydrated || reduceMotion) {
      setResetting(false);
      setOpening(false);
      setOpened(true);
      setRevealed(true);
      focusLetterHeading();
      return;
    }

    setOpening(true);
    setResetting(false);

    const overlay = rootRef.current?.querySelector<HTMLElement>(
      "[data-calendar-overlay]",
    );
    const leaf = rootRef.current?.querySelector<HTMLElement>(
      "[data-calendar-leaf]",
    );
    const sheen = rootRef.current?.querySelector<HTMLElement>(
      "[data-calendar-sheen]",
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

    if (sheen) {
      tl.fromTo(
        sheen,
        { xPercent: -120, opacity: 0 },
        {
          xPercent: 130,
          opacity: 0.78,
          duration: 0.45,
          ease: "power2.inOut",
        },
        0,
      );
    }

    if (leaf) {
      tl.to(
        leaf,
        {
          y: -44,
          x: 18,
          rotation: -6,
          scale: 0.96,
          opacity: 0,
          duration: 0.56,
          ease: "power2.inOut",
        },
        0.14,
      );
    }

    if (overlay) {
      tl.to(
        overlay,
        {
          opacity: 0,
          duration: 0.34,
          ease: "power2.inOut",
        },
        0.44,
      );
    }
  });

  const turnBackCalendar = contextSafe((): void => {
    if (locked || opening) return;

    timelineRef.current?.kill();
    timelineRef.current = null;

    setOpened(false);
    setRevealed(false);
    setResetting(true);

    window.requestAnimationFrame(() => {
      if (!preview) {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
      const resetTargets = rootRef.current?.querySelectorAll<HTMLElement>(
        "[data-calendar-overlay], [data-calendar-leaf], [data-calendar-sheen]",
      );
      if (resetTargets && resetTargets.length > 0) {
        gsap.set(resetTargets, { clearProps: "all" });
      }
      setResetting(false);
      rootRef.current
        ?.querySelector<HTMLButtonElement>("[data-calendar-button]")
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
    resetting,
    revealed,
    turnCalendarPage,
    turnBackCalendar,
  };
}
