import superjson from "superjson";
import { z } from "zod";

const responseSchema = z.object({ ok: z.literal(true), presignedUrl: z.string(), url: z.string(), headers: z.record(z.string(), z.string()) });

export const uploadAdminImage = async (file: File): Promise<string> => {
  const prepared = await fetch("/_api/admin/imageUpload", { method: "POST", headers: { "Content-Type": "application/json" }, body: superjson.stringify({ filename: file.name, contentType: file.type, sizeBytes: file.size }) });
  const raw = superjson.parse<unknown>(await prepared.text());
  if (!prepared.ok) {
    const message = raw && typeof raw === "object" && "error" in raw ? String(raw.error) : "Could not prepare image upload";
    throw new Error(message);
  }
  const result = responseSchema.parse(raw);
  const uploaded = await fetch(result.presignedUrl, { method: "PUT", headers: result.headers, body: file });
  if (!uploaded.ok) throw new Error(`Image upload failed (${uploaded.status})`);
  return result.url;
};