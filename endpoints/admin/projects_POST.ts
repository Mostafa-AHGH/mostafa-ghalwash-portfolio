import superjson from "superjson";
import { db } from "../../helpers/db";
import { adminAccess } from "../../helpers/adminAccess";
import { schema, type OutputType } from "./projects_POST.schema";

export async function handle(request: Request) {
  if (!(await adminAccess.verifyRequest(request))) return new Response(superjson.stringify({ error: "Unauthorized" }), { status: 401 });
  try {
    const input=schema.parse(superjson.parse(await request.text()));
    if(input.action==="delete") {
      if(!input.id) return new Response(superjson.stringify({error:"Project id is required"}),{status:400});
      await db.deleteFrom("portfolioProjects").where("id","=",input.id).execute();
      return new Response(superjson.stringify({ok:true} satisfies OutputType));
    }
    const required={slug:input.slug?.trim(),titleEn:input.titleEn?.trim()};
    if(!required.slug||!required.titleEn) return new Response(superjson.stringify({error:"Slug and English title are required"}),{status:400});
    const values={slug:required.slug,titleEn:required.titleEn,titleAr:input.titleAr??"",descriptionEn:input.descriptionEn??"",descriptionAr:input.descriptionAr??"",category:input.category??"BRAND IDENTITY",year:input.year??new Date().getFullYear(),services:input.services??"",coverUrl:input.coverUrl??"",gallery:input.gallery??[],status:input.status??"draft"};
    if(input.action==="update") {
      if(!input.id) return new Response(superjson.stringify({error:"Project id is required"}),{status:400});
      await db.updateTable("portfolioProjects").set({...values,updatedAt:new Date()}).where("id","=",input.id).execute();
    } else {
      await db.insertInto("portfolioProjects").values({...values,sortOrder:0}).execute();
    }
    return new Response(superjson.stringify({ok:true} satisfies OutputType));
  } catch(error) {
    const message=error instanceof Error?error.message:"Could not save project";
    const status=message.toLowerCase().includes("unique")?409:400;
    return new Response(superjson.stringify({error:status===409?"This project slug is already in use":message}),{status});
  }
}