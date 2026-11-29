import superjson from "superjson";
import { db } from "../../helpers/db";
import type { OutputType } from "./projects_GET.schema";
import type { ProjectRecord } from "../projects_GET.schema";

export async function handle(request: Request) {
  try {
    const rows=await db.selectFrom("portfolioProjects").selectAll().orderBy("sortOrder","asc").orderBy("createdAt","desc").execute();
    const projects:ProjectRecord[]=rows.map(p=>({id:String(p.id),slug:p.slug,titleEn:p.titleEn,titleAr:p.titleAr,descriptionEn:p.descriptionEn,descriptionAr:p.descriptionAr,category:p.category,year:p.year,services:p.services,coverUrl:p.coverUrl,gallery:Array.isArray(p.gallery)?p.gallery as string[]:[],status:p.status as "draft"|"published",sortOrder:p.sortOrder}));
    return new Response(superjson.stringify({projects} satisfies OutputType));
  } catch(error) { return new Response(superjson.stringify({error:error instanceof Error?error.message:"Could not load projects"}),{status:500}); }
}