import { z } from "zod";
import superjson from "superjson";
export const schema = z.object({
  action:z.enum(["create","update","delete"]), id:z.string().optional(), slug:z.string().max(100).optional(),
  titleEn:z.string().max(180).optional(), titleAr:z.string().max(180).optional(), descriptionEn:z.string().max(5000).optional(), descriptionAr:z.string().max(5000).optional(),
  category:z.string().max(80).optional(), year:z.number().int().min(1900).max(2200).optional(), services:z.string().max(500).optional(), coverUrl:z.string().max(2000).optional(), gallery:z.array(z.string().max(2000)).max(60).optional(), status:z.enum(["draft","published"]).optional()
});
export type InputType=z.infer<typeof schema>;
export type OutputType={ok:true};
export const postAdminProjects=async(body:InputType,init?:RequestInit):Promise<OutputType>=>{
 const response=await fetch("/_api/admin/projects",{method:"POST",body:superjson.stringify(schema.parse(body)),...init,headers:{"Content-Type":"application/json",...(init?.headers??{})}});
 if(!response.ok){const parsed=superjson.parse<{error:string}>(await response.text());throw new Error(parsed.error);}
 return superjson.parse<OutputType>(await response.text());
};