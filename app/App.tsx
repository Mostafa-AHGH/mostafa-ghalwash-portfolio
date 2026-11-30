import React, { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";

const HomePage = lazy(() => import("../pages/_index"));
const AdminPage = lazy(() => import("../pages/admin"));
const ProjectPage = lazy(() => import("../pages/project.$slug"));

function RouteReady({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const bootScreen = document.getElementById("boot-screen");
    if (!bootScreen) return;
    const frame = window.requestAnimationFrame(() => {
      bootScreen.classList.add("boot-screen--hidden");
      window.setTimeout(() => bootScreen.remove(), 360);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);
  return <>{children}</>;
}

function ReadyRoute({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <RouteReady>{children}</RouteReady>
    </Suspense>
  );
}

export default function App() {
  const location = useLocation();
  const backgroundLocation = (location.state as { backgroundLocation?: typeof location } | null)?.backgroundLocation;

  return (
    <>
      <Routes location={backgroundLocation || location}>
        <Route path="/" element={<ReadyRoute><HomePage /></ReadyRoute>} />
        <Route path="/project/:slug" element={<ReadyRoute><ProjectPage /></ReadyRoute>} />
        <Route path="/admin" element={<ReadyRoute><AdminPage /></ReadyRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {backgroundLocation && (
        <Routes>
          <Route path="/project/:slug" element={<ReadyRoute><ProjectPage modal /></ReadyRoute>} />
        </Routes>
      )}
    </>
  );
}
