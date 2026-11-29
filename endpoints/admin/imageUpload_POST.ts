import superjson from "superjson";
import { z } from "zod";
import { upload } from "@floot/storage";
import { adminAccess } from "../../helpers/adminAccess";

const schema = z.object({
  filename: z.string().min(1).max(180),
  contentType: z.string().regex(/^image\/(jpeg|png|webp|gif|svg\+xml)$/),
  sizeBytes: z.number().int().positive().max(10 * 1024 * 1024),
});

export async function handle(request: Request) {
  if (!(await adminAccess.verifyRequest(request))) {
    return new Response(superjson.stringify({ error: "Unauthorized" }), { status: 401 });
  }
  try {
    const input = schema.parse(superjson.parse(await request.text()));
    const safeName = input.filename.normalize("NFKD").replace(/[^a-zA-Z0-9._-]/g, "-").slice(-100) || "image";
    const filename = `portfolio/${crypto.randomUUID()}-${safeName}`;
    const result = await upload({ visibility: "public", filename, contentType: input.contentType, sizeBytes: input.sizeBytes, cacheControl: "public, max-age=31536000, immutable" });
    if (!result.ok) return new Response(superjson.stringify({ error: result.error.message }), { status: 400 });
    return new Response(superjson.stringify({ ok: true, presignedUrl: result.presignedUrl, url: result.url, headers: result.headers }), { headers: { "Content-Type": "application/json" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not prepare image upload";
    return new Response(superjson.stringify({ error: message }), { status: 400 });
  }
}