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
