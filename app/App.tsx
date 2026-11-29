import React from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import HomePage from "../pages/_index";
import AdminPage from "../pages/admin";
import ProjectPage from "../pages/project.$slug";

export default function App() {
  const location = useLocation();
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
