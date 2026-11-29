import superjson from "superjson";
import type { ProjectRecord } from "../projects_GET.schema";
export type OutputType = { projects: ProjectRecord[] };
export const getAdminProjects = async (init?: RequestInit): Promise<OutputType> => {
  const response = await fetch("/_api/admin/projects", {method:"GET",...init});
  if(!response.ok){const parsed=superjson.parse<{error:string}>(await response.text());throw new Error(parsed.error);}
  return superjson.parse<OutputType>(await response.text());
};