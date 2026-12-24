import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type MotionVector = { x: number; y: number; rotation: number; scale: number };

const entryVectors: Record<string, MotionVector> = {
  left: { x: -84, y: 18, rotation: -2.8, scale: 0.985 },
  right: { x: 84, y: -14, rotation: 2.8, scale: 0.985 },
  top: { x: 0, y: -66, rotation: -1.5, scale: 0.99 },
  bottom: { x: 0, y: 68, rotation: 1.5, scale: 0.99 },
  depth: { x: 36, y: 52, rotation: -4.5, scale: 0.84 },
  zoom: { x: 0, y: 0, rotation: -3.5, scale: 0.72 }
};

const atmosphereVectors = [
  { x: 18, y: -13, rotation: 10, scale: 1.22, scrub: 1.9 },
  { x: -22, y: 16, rotation: -15, scale: 1.3, scrub: 2.4 },
  { x: 12, y: 26, rotation: 7, scale: 1.18, scrub: 1.35 }
];

export function attachCinematicScrollMotion(root: HTMLElement): () => void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => undefined;

  gsap.registerPlugin(ScrollTrigger);
  root.setAttribute("data-gsap-scroll", "true");

  const context = gsap.context(() => {
    const atmosphere = gsap.utils.toArray<HTMLElement>("[data-atmosphere-layer]", root);
    atmosphere.forEach((layer, index) => {
      const vector = atmosphereVectors[index % atmosphereVectors.length];
      gsap.to(layer, {
        xPercent: vector.x,
        yPercent: vector.y,
        rotation: vector.rotation,
        scale: vector.scale,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: vector.scrub,
          invalidateOnRefresh: true
        }
      });
    });

    const sections = gsap.utils.toArray<HTMLElement>("[data-deck-section]", root);
    sections.forEach((section, sectionIndex) => {
      const motionTargets = gsap.utils.toArray<HTMLElement>("[data-motion]", section);
      motionTargets.forEach((target, targetIndex) => {
        const mode = target.dataset.motion || "bottom";
        const vector = entryVectors[mode] || entryVectors.bottom;
        const staggerOffset = (targetIndex % 3) * 10;
        gsap.fromTo(target,
          {
            x: vector.x,
            y: vector.y + staggerOffset,
            rotation: vector.rotation,
            scale: vector.scale,
            autoAlpha: 0.18,
            filter: "blur(9px)"
          },
          {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            autoAlpha: 1,
            filter: "blur(0px)",
            ease: "none",
            scrollTrigger: {
              trigger: target,
              start: "top 94%",
              end: "top 58%",
              scrub: 0.75,
              invalidateOnRefresh: true
            }
          }
        );
      });

      const heading = section.querySelector<HTMLElement>(".deckSlideHeading h1, .deckCoverCopy h1, .deckContactMain h1");
      if (heading) {
        gsap.fromTo(heading,
          { x: sectionIndex % 2 ? 44 : -44, y: 26, autoAlpha: 0.55, letterSpacing: "-0.045em" },
          {
            x: 0, y: 0, autoAlpha: 1, letterSpacing: "-0.075em", ease: "none",
            scrollTrigger: { trigger: section, start: "top 90%", end: "top 38%", scrub: 1.05, invalidateOnRefresh: true }
          }
        );
      }

      const rail = section.querySelector<HTMLElement>("[data-deck-rail]");
      if (rail) {
        const cards = gsap.utils.toArray<HTMLElement>(".deckProjectCard", rail);
        cards.forEach((card, cardIndex) => {
          const side = cardIndex % 2 === 0 ? -1 : 1;
          gsap.fromTo(card,
            { y: 74 + (cardIndex % 3) * 12, rotationY: side * 11, rotationZ: side * 1.8, scale: 0.84, autoAlpha: 0.52 },
            {
              y: 0, rotationY: 0, rotationZ: 0, scale: 1, autoAlpha: 1, ease: "none",
              scrollTrigger: {
                trigger: card,
                scroller: rail,
                horizontal: true,
                start: "left 96%",
                end: "center 54%",
                scrub: 0.72,
                invalidateOnRefresh: true
              }
            }
          );

          const image = card.querySelector<HTMLElement>(".deckProjectVisual img");
          if (image) {
            gsap.fromTo(image,
              { scale: 1.16, xPercent: side * -5, yPercent: 5 },
              {
                scale: 1, xPercent: 0, yPercent: 0, ease: "none",
                scrollTrigger: {
                  trigger: card,
                  scroller: rail,
                  horizontal: true,
                  start: "left 100%",
                  end: "right 12%",
                  scrub: 0.9,
                  invalidateOnRefresh: true
                }
              }
            );
          }
        });
      }

      const logoTiles = gsap.utils.toArray<HTMLElement>(".deckLogoTile", section);
      logoTiles.forEach((tile, tileIndex) => {
        const side = tileIndex % 2 === 0 ? -1 : 1;
        gsap.fromTo(tile,
          { y: 56 + (tileIndex % 4) * 7, x: side * 22, rotation: side * 2.6, scale: 0.86, autoAlpha: 0.28 },
          {
            y: 0, x: 0, rotation: 0, scale: 1, autoAlpha: 1, ease: "none",
            scrollTrigger: { trigger: tile, start: "top 94%", end: "top 52%", scrub: 0.7, invalidateOnRefresh: true }
          }
        );
      });
    });
  }, root);

  const refreshFrame = window.requestAnimationFrame(() => ScrollTrigger.refresh());

  return () => {
    window.cancelAnimationFrame(refreshFrame);
    context.revert();
    root.removeAttribute("data-gsap-scroll");
  };
}
