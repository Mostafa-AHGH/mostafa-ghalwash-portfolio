import superjson from "superjson";

export type ProjectRecord = { id: string; slug: string; titleEn: string; titleAr: string; descriptionEn: string; descriptionAr: string; category: string; year: number; services: string; coverUrl: string; gallery: string[]; status: "draft" | "published"; sortOrder: number };
export type OutputType = { projects: ProjectRecord[] };
export const getProjects = async (init?: RequestInit): Promise<OutputType> => {
  const response = await fetch("/_api/projects", { method: "GET", ...init });
  if (!response.ok) { const parsed = superjson.parse<{error:string}>(await response.text()); throw new Error(parsed.error); }
  return superjson.parse<OutputType>(await response.text());
};