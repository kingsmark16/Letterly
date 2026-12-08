import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import type { RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

type GoldenTributeOpeningOptions = {
  rootRef: RefObject<HTMLDivElement | null>;
  readerHeadingRef: RefObject<HTMLHeadingElement | null>;
  initialOpened: boolean;
  locked: boolean;
  hydrated: boolean;
  clientReady: boolean;
  reduceMotion: boolean;
  preview?: boolean;
};

export function useGoldenTributeOpening({
  rootRef,
  readerHeadingRef,
  initialOpened,
  locked,
  hydrated,
  clientReady,
  reduceMotion,
  preview = false,
}: GoldenTributeOpeningOptions) {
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
      if (locked || !hydrated || reduceMotion || resetting) return;

      if (opened && !resetting) {
        if (initialOpened) {
          setRevealed(true);
          return;
        }

        const content = rootRef.current?.querySelector<HTMLElement>(
          "[data-letter-content-wrapper]",
        );
        const header =
          rootRef.current?.querySelector<HTMLElement>("[data-gt-header]");
        const heroEditorial = rootRef.current?.querySelector<HTMLElement>(
          "[data-gt-hero-editorial]",
        );
        const heroCrest = rootRef.current?.querySelector<HTMLElement>(
          "[data-gt-hero-crest]",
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
              duration: 0.54,
              ease: "power2.out",
              clearProps: "transform",
            },
          );
        }
        if (header) {
          reveal.fromTo(
            header,
            { opacity: 0.01, y: -10 },
            {
              opacity: 1,
              y: 0,
              duration: 0.38,
              ease: "power2.out",
              clearProps: "transform",
            },
            "<0.06",
          );
        }
        if (heroEditorial) {
          reveal.fromTo(
            heroEditorial,
            { opacity: 0.01, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.48,
              ease: "power2.out",
              clearProps: "transform",
            },
            "<0.08",
          );
        }
        if (heroCrest) {
          reveal.fromTo(
            heroCrest,
            { opacity: 0.01, scale: 0.94, y: 12 },
            {
              opacity: 1,
              scale: 1,
              y: 0,
              duration: 0.5,
              ease: "power2.out",
              clearProps: "transform",
            },
            "<0.08",
          );
        }
        return;
      }

      // Animate only the decorative inner clasp ring so the <button> bounding box remains stationary.
      const claspRing =
        rootRef.current?.querySelector<HTMLElement>("[data-clasp-ring]");
      const idle = gsap.timeline({ repeat: -1, yoyo: true });

      if (claspRing) {
        idle.to(
          claspRing,
          {
            scale: 1.07,
            duration: 2.2,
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

  const openFolio = contextSafe((): void => {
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
      "[data-folio-overlay]",
    );
    const clasp = rootRef.current?.querySelector<HTMLElement>(
      "[data-clasp-button]",
    );
    const bookplate = rootRef.current?.querySelector<HTMLElement>(
      "[data-folio-bookplate]",
    );
    const folio =
      rootRef.current?.querySelector<HTMLElement>("[data-folio-shell]");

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
          x: 18,
          scale: 1.08,
          opacity: 0,
          duration: 0.28,
          ease: "power2.in",
        },
        0,
      );
    }

    if (bookplate) {
      tl.to(
        bookplate,
        {
          y: -28,
          scale: 1.02,
          opacity: 0,
          duration: 0.44,
          ease: "power2.inOut",
        },
        0.1,
      );
    }

    if (folio) {
      tl.to(
        folio,
        {
          rotateY: -12,
          y: 18,
          opacity: 0,
          duration: 0.46,
          ease: "power2.inOut",
        },
        0.18,
      );
    }

    if (overlay) {
      tl.to(
        overlay,
        {
          opacity: 0,
          duration: 0.3,
          ease: "power2.inOut",
        },
        0.38,
      );
    }
  });

  const closeFolio = contextSafe((): void => {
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
        "[data-folio-overlay], [data-folio-shell], [data-folio-bookplate], [data-clasp-button], [data-clasp-ring]",
      );
      if (resetTargets && resetTargets.length > 0) {
        gsap.set(resetTargets, { clearProps: "all" });
      }
      setResetting(false);
      rootRef.current
        ?.querySelector<HTMLButtonElement>("[data-open-folio-button]")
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
    openFolio,
    closeFolio,
  };
}
