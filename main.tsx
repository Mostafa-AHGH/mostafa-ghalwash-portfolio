import React from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./app/App";
import SmoothScroll from "./app/SmoothScroll";
import "./base.css";
import "./app/global.css";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <HashRouter>
      <SmoothScroll />
      <App />
    </HashRouter>
  </React.StrictMode>
);
