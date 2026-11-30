import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command }) => ({
  base: "/mostafa-ghalwash-portfolio/",
  publicDir: command === "build" ? false : "public",
  plugins: [react()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
}));