import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import HomePage from "../pages/_index";
import AdminPage from "../pages/admin";
import ProjectPage from "../pages/project.$slug";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/project/:slug" element={<ProjectPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}