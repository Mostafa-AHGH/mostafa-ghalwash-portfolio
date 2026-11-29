import React from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./app/App";
import "./base.css";
import "./app/global.css";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
);

const bootScreen = document.getElementById("boot-screen");
if (bootScreen) {
  window.requestAnimationFrame(() => {
    bootScreen.classList.add("boot-screen--hidden");
    window.setTimeout(() => bootScreen.remove(), 360);
  });
}