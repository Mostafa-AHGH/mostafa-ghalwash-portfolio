import portfolioFile from "../data/portfolio-published.generated.json";
import type { ProjectRecord } from "./types";

export const allProjects = portfolioFile.projects as ProjectRecord[];

export const getPublishedProjects = () =>
  allProjects
    .filter((project) => project.status === "published")
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

export function getAssetUrl(path?: string | null): string {
  if (!path) return "";
  const value = path.trim();
  if (!value) return "";
  if (/^https:\/\//i.test(value)) return value;
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(value)) return "";
  if (value.startsWith("/_cdn/")) return "";

  const relative = value.replace(/\\/g, "/").replace(/^\/+/, "");
  const segments = relative.split("/");
  if (segments.some((segment) => segment === "." || segment === "..")) return "";

  const optimized = import.meta.env.PROD && relative.startsWith("projects/")
    ? relative.replace(/\.(png|jpe?g)$/i, ".webp")
    : relative;

  return `${import.meta.env.BASE_URL}${optimized}`;
}
