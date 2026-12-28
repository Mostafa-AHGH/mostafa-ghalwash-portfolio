import React, { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";

const HomePage = lazy(() => import("../pages/_index"));
const AdminPage = lazy(() => import("../pages/admin"));

const PROJECT_CHUNK_RETRY_KEY = "mostafa-portfolio-project-chunk-retry";
async function loadProjectPage() {
  try {
    const page = await import("../pages/project.$slug");
    try { window.sessionStorage.removeItem(PROJECT_CHUNK_RETRY_KEY); } catch { /* storage may be unavailable */ }
    return page;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (/dynamically imported|importing a module script|loading chunk|chunkloaderror|failed to fetch|load failed/i.test(message)) {
      try {
        if (window.sessionStorage.getItem(PROJECT_CHUNK_RETRY_KEY) !== "1") {
          window.sessionStorage.setItem(PROJECT_CHUNK_RETRY_KEY, "1");
          window.location.reload();
        }
      } catch { /* the route error boundary below still provides a manual recovery */ }
    }
    throw error;
  }
}
const ProjectPage = lazy(loadProjectPage);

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

function RouteLoading({ modal = false }: { modal?: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: modal ? "fixed" : "relative",
        inset: modal ? 0 : undefined,
        zIndex: modal ? 1100 : undefined,
        minHeight: modal ? "100vh" : "60vh",
        display: "grid",
        placeItems: "center",
        gap: 12,
        background: modal ? "rgba(9,9,9,.96)" : "#090909",
        color: "#f3f0eb",
        font: "700 10px var(--font-family-display)",
        letterSpacing: "2px",
      }}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#ed2929" strokeWidth="1.7" strokeLinecap="round"><path d="M12 1.5v6M12 16.5v6M1.5 12h6M16.5 12h6M4.6 4.6l4.2 4.2m6.4 6.4 4.2 4.2m0-14.8-4.2 4.2m-6.4 6.4-4.2 4.2"/></svg>
      <span>OPENING PROJECT</span>
    </div>
  );
}

class RouteErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() {
    document.getElementById("boot-screen")?.remove();
  }
  render() {
    if (this.state.failed) {
      return (
        <div role="alert" style={{ minHeight: "70vh", display: "grid", placeContent: "center", gap: 14, padding: 24, background: "#090909", color: "#f3f0eb", textAlign: "center" }}>
          <strong style={{ color: "#ed2929", font: "700 11px var(--font-family-display)", letterSpacing: "2px" }}>PROJECT COULD NOT OPEN</strong>
          <span style={{ color: "#aaa39b", fontSize: 12 }}>Reload the page to retry loading this project.</span>
          <button type="button" onClick={() => window.location.reload()} style={{ justifySelf: "center", border: "1px solid #ed2929", background: "#ed2929", color: "#fff", padding: "12px 18px", font: "700 9px var(--font-family-display)", letterSpacing: "1px" }}>RELOAD PROJECT ↗</button>
        </div>
      );
    }
    return this.props.children;
  }
}

function ReadyRoute({ children, modal = false }: { children: React.ReactNode; modal?: boolean }) {
  return (
    <RouteErrorBoundary>
      <Suspense fallback={<RouteLoading modal={modal} />}>
        <RouteReady>{children}</RouteReady>
      </Suspense>
    </RouteErrorBoundary>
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
          <Route path="/project/:slug" element={<ReadyRoute modal><ProjectPage modal /></ReadyRoute>} />
        </Routes>
      )}
    </>
  );
}
