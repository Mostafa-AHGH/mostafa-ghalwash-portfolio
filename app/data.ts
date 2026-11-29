import portfolioFile from "../data/portfolio-projects.json";
import type { ProjectRecord } from "./types";

export const allProjects = portfolioFile.projects as ProjectRecord[];

export const getPublishedProjects = () =>
  allProjects
    .filter((project) => project.status === "published")
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

export function getAssetUrl(path?: string | null): string {
  if (!path) return "";
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  if (path.startsWith("/_cdn/")) return "";
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}