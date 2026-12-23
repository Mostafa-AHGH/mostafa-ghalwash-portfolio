type MagneticTarget = HTMLElement & { dataset: DOMStringMap };

export function attachMagneticInteractions(root: HTMLElement): () => void {
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (!finePointer.matches || reducedMotion.matches) return () => undefined;

  const targets = Array.from(root.querySelectorAll<MagneticTarget>("[data-magnetic]"));
  const cleanups: Array<() => void> = [];

  targets.forEach((element) => {
    let frame = 0;

    const reset = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      element.style.translate = "";
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const strength = Math.min(0.22, Math.max(0.06, Number(element.dataset.magneticStrength) || 0.14));
      const maxOffset = 10;
      const offsetX = Math.max(-maxOffset, Math.min(maxOffset, (event.clientX - (rect.left + rect.width / 2)) * strength));
      const offsetY = Math.max(-maxOffset, Math.min(maxOffset, (event.clientY - (rect.top + rect.height / 2)) * strength));

      if (frame) window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        element.style.translate = `${offsetX.toFixed(2)}px ${offsetY.toFixed(2)}px`;
        frame = 0;
      });
    };

    element.addEventListener("pointermove", onPointerMove, { passive: true });
    element.addEventListener("pointerleave", reset);
    element.addEventListener("blur", reset);

    cleanups.push(() => {
      reset();
      element.removeEventListener("pointermove", onPointerMove);
      element.removeEventListener("pointerleave", reset);
      element.removeEventListener("blur", reset);
    });
  });

  return () => cleanups.forEach((cleanup) => cleanup());
}


export function attachHeroScrollMotion(root: HTMLElement): () => void {
  let disposed = false;
  let revert: () => void = () => {};

  void Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
    .then(([gsapModule, scrollTriggerModule]) => {
      if (disposed) return;

      const gsap = gsapModule.gsap ?? gsapModule.default;
      const ScrollTrigger = scrollTriggerModule.ScrollTrigger ?? scrollTriggerModule.default;
      gsap.registerPlugin(ScrollTrigger);

      const hero = root.querySelector<HTMLElement>("#top");
      const orbit = root.querySelector<HTMLElement>("[class*='heroPortraitOrbit']");
      if (!hero || !orbit) return;

      const media = gsap.matchMedia();
      media.add("(min-width: 901px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        gsap.to(orbit, {
          yPercent: -9,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: 1,
            invalidateOnRefresh: true
          }
        });
      });

      revert = () => media.revert();
    })
    .catch(() => {
      // The page remains fully usable if the optional motion chunk cannot load.
    });

  return () => {
    disposed = true;
    revert();
  };
}


export function attachHeroPointerMotion(root: HTMLElement): () => void {
  const hero = root.querySelector<HTMLElement>("#top");
  const orbit = hero?.querySelector<HTMLElement>("[class*='heroPortraitOrbit']");
  const glow = hero?.querySelector<HTMLElement>("[class*='heroPortraitGlow']");
  if (!hero || !orbit || !glow) return () => undefined;

  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!finePointer.matches || reducedMotion.matches) return () => undefined;

  let frame = 0;
  let currentX = 0;
  let currentY = 0;
  let targetX = 0;
  let targetY = 0;

  const render = () => {
    currentX += (targetX - currentX) * 0.12;
    currentY += (targetY - currentY) * 0.12;
    orbit.style.translate = `${(currentX * 8).toFixed(2)}px ${(currentY * 8).toFixed(2)}px`;
    glow.style.translate = `${(currentX * 16).toFixed(2)}px ${(currentY * 12).toFixed(2)}px`;

    if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
      frame = window.requestAnimationFrame(render);
    } else {
      frame = 0;
    }
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const rect = hero.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
    targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
    if (!frame) frame = window.requestAnimationFrame(render);
  };

  const onPointerLeave = () => {
    targetX = 0;
    targetY = 0;
    if (!frame) frame = window.requestAnimationFrame(render);
  };

  hero.addEventListener("pointermove", onPointerMove, { passive: true });
  hero.addEventListener("pointerleave", onPointerLeave);
  return () => {
    if (frame) window.cancelAnimationFrame(frame);
    hero.removeEventListener("pointermove", onPointerMove);
    hero.removeEventListener("pointerleave", onPointerLeave);
    orbit.style.translate = "";
    glow.style.translate = "";
  };
}
