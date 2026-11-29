import superjson from "superjson";
import { db } from "../helpers/db";
import type { OutputType, ProjectRecord } from "./projects_GET.schema";

export async function handle() {
  try {
    const rows = await db.selectFrom("portfolioProjects").selectAll().where("status","=","published").orderBy("sortOrder","asc").orderBy("createdAt","desc").execute();
    const projects: ProjectRecord[] = rows.map(p => ({ id:String(p.id), slug:p.slug, titleEn:p.titleEn, titleAr:p.titleAr, descriptionEn:p.descriptionEn, descriptionAr:p.descriptionAr, category:p.category, year:p.year, services:p.services, coverUrl:p.coverUrl, gallery:Array.isArray(p.gallery)?p.gallery as string[]:[], status:p.status as "draft"|"published", sortOrder:p.sortOrder }));
    return new Response(superjson.stringify({projects} satisfies OutputType), {headers:{"Cache-Control":"no-store, max-age=0"}});
  } catch (error) { console.error(error); return new Response(superjson.stringify({error:"Could not load portfolio projects"}),{status:500}); }
}