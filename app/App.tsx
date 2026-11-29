import React from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import HomePage from "../pages/_index";
import AdminPage from "../pages/admin";
import ProjectPage from "../pages/project.$slug";

export default function App() {
  const location = useLocation();
  useEffect(() => {
    let activeScroller: HTMLElement | null = null;
    let targetTop = 0;
    let frame = 0;

    const animate = () => {
      if (!activeScroller) { frame = 0; return; }
      const current = activeScroller.scrollTop;
      const distance = targetTop - current;
      if (Math.abs(distance) < 0.75) {
        activeScroller.scrollTop = targetTop;
        frame = 0;
        return;
      }
      activeScroller.scrollTop = current + distance * 0.16;
      frame = window.requestAnimationFrame(animate);
    };

    const onWheel = (event: WheelEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.deltaY === 0) return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.closest("input, textarea, select, [data-native-scroll]")) return;

      const modalScroller = target?.closest<HTMLElement>(".modalScroll") ?? null;
      if (document.body.style.overflow === "hidden" && !modalScroller) return;
      const scroller = modalScroller ?? document.scrollingElement as HTMLElement | null;
      if (!scroller) return;

      const maxTop = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      const currentTop = scroller.scrollTop;
      if (maxTop <= 0) return;
      if (activeScroller !== scroller) {
        activeScroller = scroller;
        targetTop = currentTop;
      }
      const nextTop = Math.min(maxTop, Math.max(0, targetTop + event.deltaY * 1.25));
      if (Math.abs(nextTop - currentTop) < 0.5) return;
      targetTop = nextTop;
      event.preventDefault();
      if (!frame) frame = window.requestAnimationFrame(animate);
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!reduceMotion.matches) window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", onWheel);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);
  const backgroundLocation = (location.state as { backgroundLocation?: typeof location } | null)?.backgroundLocation;

  return (
    <>
      <Routes location={backgroundLocation || location}>
        <Route path="/" element={<HomePage />} />
        <Route path="/project/:slug" element={<ProjectPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {backgroundLocation && (
        <Routes>
          <Route path="/project/:slug" element={<ProjectPage modal />} />
        </Routes>
      )}
    </>
  );
}