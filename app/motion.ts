type MagneticTarget = HTMLElement & { dataset: DOMStringMap };
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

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
      const strength = clamp(Number(element.dataset.magneticStrength) || 0.22, 0.1, 0.28);
      const maxOffset = 18;
      const offsetX = clamp((event.clientX - (rect.left + rect.width / 2)) * strength, -maxOffset, maxOffset);
      const offsetY = clamp((event.clientY - (rect.top + rect.height / 2)) * strength, -maxOffset, maxOffset);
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
      const orbit = hero?.querySelector<HTMLElement>("[class*='heroPortraitOrbit']");
      if (!hero || !orbit) return;

      const media = gsap.matchMedia();
      media.add("(min-width: 901px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
        gsap.to(orbit, {
          yPercent: -18,
          ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.9, invalidateOnRefresh: true }
        });
        const disc = hero.querySelector<HTMLElement>("[data-hero-disc]");
        if (disc) gsap.to(disc, {
          yPercent: -24, scale: 1.12, ease: "none",
          scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 1, invalidateOnRefresh: true }
        });
        const pins = Array.from(root.querySelectorAll<HTMLElement>(".keyVisualTrack .keyVisualPin"));
        pins.forEach((pin) => {
          gsap.fromTo(pin,
            { autoAlpha: 0.72, clipPath: "inset(8% 7% round 14px)" },
            { autoAlpha: 1, clipPath: "inset(0% 0% round 0px)", ease: "none",
              scrollTrigger: { trigger: pin.parentElement ?? pin, start: "top 88%", end: "top 32%", scrub: 0.8, invalidateOnRefresh: true } }
          );
        });
      });
      revert = () => media.revert();
    })
    .catch(() => {
      // Optional motion must never prevent the portfolio from rendering.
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
  const portrait = hero?.querySelector<HTMLElement>("[data-hero-parallax]");
  const disc = hero?.querySelector<HTMLElement>("[data-hero-disc]");
  if (!hero || !orbit || !glow) return () => undefined;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!finePointer.matches || reducedMotion.matches) return () => undefined;

  let frame = 0;
  let currentX = 0, currentY = 0, targetX = 0, targetY = 0;
  const render = () => {
    currentX += (targetX - currentX) * 0.13;
    currentY += (targetY - currentY) * 0.13;
    orbit.style.translate = `${(currentX * 18).toFixed(2)}px ${(currentY * 15).toFixed(2)}px`;
    glow.style.translate = `${(currentX * 30).toFixed(2)}px ${(currentY * 23).toFixed(2)}px`;
    if (portrait) portrait.style.translate = `${(currentX * 9).toFixed(2)}px ${(currentY * 7).toFixed(2)}px`;
    if (disc) disc.style.translate = `${(-currentX * 24).toFixed(2)}px ${(-currentY * 18).toFixed(2)}px`;
    if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) frame = window.requestAnimationFrame(render);
    else frame = 0;
  };
  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    const rect = hero.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetX = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
    targetY = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
    if (!frame) frame = window.requestAnimationFrame(render);
  };
  const onPointerLeave = () => {
    targetX = 0; targetY = 0;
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
    if (portrait) portrait.style.translate = "";
    if (disc) disc.style.translate = "";
  };
}

type TiltTarget = { trigger: HTMLElement; target: HTMLElement; kind: "social" | "keyvisual" | "branding" };

export function attachShowcasePointerMotion(root: HTMLElement): () => void {
  const finePointer = window.matchMedia("(min-width: 901px) and (hover: hover) and (pointer: fine)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!finePointer.matches || reducedMotion.matches) return () => undefined;
  const targets: TiltTarget[] = [];
  root.querySelectorAll<HTMLElement>(".socialDesktop .showCardLink").forEach((trigger) => {
    const target = trigger.querySelector<HTMLElement>(".showCardMedia");
    if (target) targets.push({ trigger: target, target, kind: "social" });
  });
  root.querySelectorAll<HTMLElement>(".keyVisualTrack .keyVisualPin").forEach((pin) => targets.push({ trigger: pin, target: pin, kind: "keyvisual" }));
  root.querySelectorAll<HTMLElement>(".brandingLogoItem").forEach((item) => targets.push({ trigger: item, target: item, kind: "branding" }));
  const cleanups: Array<() => void> = [];

  targets.forEach(({ trigger, target, kind }) => {
    let frame = 0, pointerX = 0, pointerY = 0;
    const variables = kind === "social"
      ? ["--social-tilt-x","--social-tilt-y","--social-pointer-x","--social-pointer-y","--social-image-x","--social-image-y"]
      : kind === "keyvisual"
        ? ["--kv-tilt-x","--kv-tilt-y","--kv-pointer-x","--kv-pointer-y"]
        : ["--logo-tilt-x","--logo-tilt-y","--logo-scale","--logo-pointer-x","--logo-pointer-y"];
    const clear = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      variables.forEach((name) => target.style.removeProperty(name));
    };
    const render = () => {
      frame = 0;
      const rect = trigger.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = clamp((pointerX / rect.width) * 2 - 1, -1, 1);
      const ny = clamp((pointerY / rect.height) * 2 - 1, -1, 1);
      const x = `${(pointerX / rect.width * 100).toFixed(1)}%`;
      const y = `${(pointerY / rect.height * 100).toFixed(1)}%`;
      if (kind === "social") {
        target.style.setProperty("--social-tilt-x", `${(nx * 10).toFixed(2)}deg`);
        target.style.setProperty("--social-tilt-y", `${(-ny * 10).toFixed(2)}deg`);
        target.style.setProperty("--social-pointer-x", x);
        target.style.setProperty("--social-pointer-y", y);
        target.style.setProperty("--social-image-x", `${(-nx * 12).toFixed(2)}px`);
        target.style.setProperty("--social-image-y", `${(-ny * 10).toFixed(2)}px`);
      } else if (kind === "keyvisual") {
        target.style.setProperty("--kv-tilt-x", `${(nx * 5.5).toFixed(2)}deg`);
        target.style.setProperty("--kv-tilt-y", `${(-ny * 5.5).toFixed(2)}deg`);
        target.style.setProperty("--kv-pointer-x", x);
        target.style.setProperty("--kv-pointer-y", y);
      } else {
        target.style.setProperty("--logo-tilt-x", `${(nx * 11).toFixed(2)}deg`);
        target.style.setProperty("--logo-tilt-y", `${(-ny * 9).toFixed(2)}deg`);
        target.style.setProperty("--logo-scale", "1.1");
        target.style.setProperty("--logo-pointer-x", x);
        target.style.setProperty("--logo-pointer-y", y);
      }
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const rect = trigger.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
      if (!frame) frame = window.requestAnimationFrame(render);
    };
    trigger.addEventListener("pointermove", onPointerMove, { passive: true });
    trigger.addEventListener("pointerleave", clear);
    trigger.addEventListener("blur", clear);
    cleanups.push(() => {
      clear();
      trigger.removeEventListener("pointermove", onPointerMove);
      trigger.removeEventListener("pointerleave", clear);
      trigger.removeEventListener("blur", clear);
    });
  });
  return () => cleanups.forEach((cleanup) => cleanup());
}
